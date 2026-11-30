import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { parseVideoUrl } from "@/lib/learning/video";
import { linkKey } from "./links";

export interface ChapterOption {
  unitId: string;
  title: string;
  videoCount: number;
  lessonCount: number;
}
export interface CourseChapters {
  courseId: string;
  title: string;
  status: "draft" | "published";
  grade: number | null;
  subject: string | null;
  updatedAt: string;
  chapters: ChapterOption[];
}

type Obj = Record<string, unknown>;

/** All courses available to teachers, with chapters and video counts. */
export async function getTeacherChapters(_userId: string): Promise<CourseChapters[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("courses")
    .select("id, title, status, updated_at, class:classes(grade), subject:subjects(name), units(id, title, position, lessons(id, content:lesson_content(video_url)) )")
    .order("title");
  if (error) throw new Error("Could not load your courses.");

  return ((data ?? []) as unknown as Obj[]).map((c) => {
    const units = ((c.units ?? []) as Obj[])
      .slice()
      .sort((a, b) => (a.position as number) - (b.position as number));
    const courseClass = Array.isArray(c.class) ? (c.class[0] as Obj | undefined) : (c.class as Obj | null);
    const courseSubject = Array.isArray(c.subject) ? (c.subject[0] as Obj | undefined) : (c.subject as Obj | null);
    return {
      courseId: c.id as string,
      title: c.title as string,
      status: c.status as "draft" | "published",
      grade: typeof courseClass?.grade === "number" ? courseClass.grade : null,
      subject: typeof courseSubject?.name === "string" ? courseSubject.name : null,
      updatedAt: typeof c.updated_at === "string" ? c.updated_at : "",
      chapters: units.map((u) => {
        const lessons = (u.lessons ?? []) as Obj[];
        const videoCount = lessons.filter((lesson) => {
          const content = Array.isArray(lesson.content) ? (lesson.content[0] as Obj | undefined) : (lesson.content as Obj | null);
          return typeof content?.video_url === "string" && parseVideoUrl(content.video_url) !== null;
        }).length;
        return { unitId: u.id as string, title: u.title as string, videoCount, lessonCount: lessons.length };
      }),
    };
  });
}

export interface ChapterVideo {
  lessonId: string;
  uploadedBy: string | null;
  title: string;
  position: number;
  updatedAt: string;
  isPublished: boolean;
  videoUrl: string | null;
  /** Teacher-authored transcript or timestamped WebVTT/SRT captions. */
  transcript: string;
  /** YouTube id or direct-file URL; used to spot duplicates when adding. */
  key: string | null;
  youtubeId: string | null;
  startedCount: number;
  completedCount: number;
  lastViewedAt: string | null;
  /** Average latest saved playback position across learners, not cumulative watch time. */
  averageSavedPositionSeconds: number | null;
  /** Study materials the teacher attached to this lesson. */
  resources: { id: string; title: string; type: "pdf" | "notes" | "presentation" | "image" | "link" }[];
}
export interface ChapterDetail {
  unitId: string;
  title: string;
  courseId: string;
  courseTitle: string;
  courseStatus: "draft" | "published";
  analyticsAvailable: boolean;
  videos: ChapterVideo[];
}

/** One chapter of any course available to a signed-in teacher. */
export async function getChapterDetail(unitId: string, userId: string): Promise<ChapterDetail | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("units")
    .select(
      "id, title, course:courses(id, title, status, created_by), lessons(id, title, position, updated_at, is_published, uploaded_by, content:lesson_content(video_url, transcript), resources(id, title, resource_type, created_at))",
    )
    .eq("id", unitId)
    .maybeSingle();
  if (error || !data) return null;

  const row = data as unknown as Obj;
  // This aggregate RPC exposes no student names or individual records. It is added
  // through a separate, non-destructive migration; older databases safely show no stats.
  const { data: analyticsData, error: analyticsError } = await supabase.rpc("get_teacher_unit_video_analytics", { p_unit_id: unitId });
  const analyticsAvailable = !analyticsError;
  const analyticsByLesson = new Map(
    ((analyticsData ?? []) as { lesson_id: string; started_count: number | string; completed_count: number | string; last_viewed_at: string | null; average_saved_position_seconds: number | string | null }[])
      .map((entry) => [entry.lesson_id, entry]),
  );
  const one = <T,>(v: T | T[] | null): T | null => (Array.isArray(v) ? (v[0] ?? null) : v);
  const course = one(row.course as Obj | Obj[] | null);
  if (!course) return null;

  const videos = ((row.lessons ?? []) as Obj[])
    .slice()
    .sort((a, b) => (a.position as number) - (b.position as number))
    .map((l): ChapterVideo => {
      const content = one(l.content as Obj | Obj[] | null);
      const videoUrl = (content?.video_url as string | null | undefined) ?? null;
      const source = parseVideoUrl(videoUrl);
      return {
        lessonId: l.id as string,
        uploadedBy: typeof l.uploaded_by === "string" ? l.uploaded_by : null,
        title: l.title as string,
        position: l.position as number,
        updatedAt: typeof l.updated_at === "string" ? l.updated_at : "",
        isPublished: l.is_published as boolean,
        videoUrl,
        transcript: typeof content?.transcript === "string" ? content.transcript : "",
        key: source ? linkKey(source) : null,
        youtubeId: source?.kind === "youtube" ? source.videoId : null,
        startedCount: Number(analyticsByLesson.get(l.id as string)?.started_count ?? 0),
        completedCount: Number(analyticsByLesson.get(l.id as string)?.completed_count ?? 0),
        lastViewedAt: analyticsByLesson.get(l.id as string)?.last_viewed_at ?? null,
        averageSavedPositionSeconds: analyticsByLesson.get(l.id as string)?.average_saved_position_seconds == null
          ? null
          : Number(analyticsByLesson.get(l.id as string)?.average_saved_position_seconds),
        resources: ((l.resources ?? []) as Obj[])
          .slice()
          .sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)))
          .map((r) => ({
            id: r.id as string,
            title: r.title as string,
            type: r.resource_type as ChapterVideo["resources"][number]["type"],
          })),
      };
    });

  return {
    unitId: row.id as string,
    title: row.title as string,
    courseId: course.id as string,
    courseTitle: course.title as string,
    courseStatus: course.status as "draft" | "published",
    analyticsAvailable,
    videos,
  };
}
