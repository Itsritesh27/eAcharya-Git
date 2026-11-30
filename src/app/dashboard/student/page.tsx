import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, BookX, CalendarClock, CheckCircle2, ClipboardList, Clock3, LineChart, Medal, PlayCircle, Sparkles, type LucideIcon } from "lucide-react";

import { CourseCard } from "@/components/curriculum/course-card";
import { LandscapeArt, type LandscapeVariant } from "@/components/landing/landscape-art";
import { ProgressBar } from "@/components/learning/progress-bar";
import { buttonClasses } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { requireRole } from "@/lib/auth/session";
import { listStudentAssessments, type StudentAssessment } from "@/lib/assessments/student-data";
import { getEnrolledCourses, getRecentLessons } from "@/lib/data/learning";
import { createClient } from "@/lib/supabase/server";
import { combineProgress } from "@/lib/learning/progress";
import { timed } from "@/lib/perf";

export const metadata: Metadata = { title: "Student Dashboard" };
export const dynamic = "force-dynamic";

const VARIANT: Record<number, LandscapeVariant> = { 9: "hills", 10: "farmland", 11: "peaks", 12: "city" };
const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

function Stat({ icon: Icon, value, label, tone }: { icon: LucideIcon; value: string; label: string; tone: string }) {
  return (
    <li className="flex items-center gap-3 rounded-card border border-sage-200 bg-white p-4 shadow-card">
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tone}`}>
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <div>
        <p className="text-2xl font-extrabold leading-none text-forest-950">{value}</p>
        <p className="mt-1 text-xs text-forest-600">{label}</p>
      </div>
    </li>
  );
}

export default async function StudentDashboardPage() {
  const session = await timed("requireRole total", () => requireRole("student"));
  const supabase = await createClient();

  const [enrolled, recent, assessments, results, gameAttemptsResult] = await Promise.all([
    timed("getEnrolledCourses", () => getEnrolledCourses(session.userId)),
    timed("getRecentLessons", () => getRecentLessons(session.userId, 5)),
    timed("listStudentAssessments", () => listStudentAssessments()).catch(() => [] as StudentAssessment[]),
    timed("rpc get_my_results", () => supabase.rpc("get_my_results")).then((r) => (Array.isArray(r.data) ? r.data : []) as { assessment_id: string; percentage: number | null }[]),
    timed("activity attempts", () => supabase.from("activity_attempts").select("id, game_key, score, max_score, created_at").eq("student_id", session.userId).order("created_at", { ascending: false }).limit(4)),
  ]);

  const overall = combineProgress(enrolled.map((e) => e.progress));
  const resume = recent.find((r) => r.status === "in_progress") ?? recent[0] ?? null;
  const resumeCourse = resume ? enrolled.find((e) => e.course.title === resume.courseTitle) : undefined;

  const doneIds = new Set(results.map((r) => r.assessment_id));
  const upcoming = assessments.filter((a) => a.availability !== "closed" && !doneIds.has(a.id));
  const scored = results.map((r) => r.percentage).filter((p): p is number => typeof p === "number");
  const avg = scored.length ? Math.round(scored.reduce((a, b) => a + b, 0) / scored.length) : null;
  const gameAttempts = (gameAttemptsResult.data ?? []) as { id: string; game_key: string; score: number; max_score: number; created_at: string }[];
  const activityItems = [
    ...recent.map((item) => ({
      id: `lesson-${item.lessonId}`,
      label: item.status === "completed" ? "Completed a lesson" : "Continued a lesson",
      title: item.lessonTitle,
      detail: `${item.courseTitle} · ${item.unitTitle}`,
      at: item.lastAccessedAt,
      href: `/tutorials/${item.lessonId}`,
      kind: "lesson" as const,
    })),
    ...gameAttempts.map((item) => ({
      id: `game-${item.id}`,
      label: "Completed a practice game",
      title: item.game_key === "flag_challenge" ? "Flag Challenge" : "Geo Detective",
      detail: `Score: ${item.score} / ${item.max_score}`,
      at: item.created_at,
      href: "/geography-lab#games",
      kind: "game" as const,
    })),
  ].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime()).slice(0, 5);
  const milestones = [
    { title: "First lesson completed", detail: "Finish your first lesson", reached: overall.completed >= 1 },
    { title: "Learning streak starter", detail: "Complete five lessons", reached: overall.completed >= 5 },
    { title: "Course explorer", detail: "Enrol in at least two courses", reached: enrolled.length >= 2 },
    { title: "Assessment attempt", detail: "Receive your first assessment result", reached: results.length >= 1 },
    { title: "Practice explorer", detail: "Complete your first Geography Lab game", reached: gameAttempts.length >= 1 },
  ];

  const first = session.profile.full_name.trim().split(/\s+/)[0];

  return (
    <>
      <PageHeader eyebrow="Student dashboard" title={first ? `Welcome back, ${first}!` : "Welcome back!"} description="Continue your lessons, check upcoming assessments and keep track of your learning progress." />

      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Your summary">
        <Stat icon={CheckCircle2} value={String(overall.completed)} label="Lessons completed" tone="bg-brand-50 text-brand-700" />
        <Stat icon={ClipboardList} value={String(upcoming.length)} label="Assessments pending" tone="bg-amber-50 text-amber-700" />
        <Stat icon={LineChart} value={avg === null ? "—" : `${avg}%`} label="Average score" tone="bg-brand-50 text-brand-700" />
        <Stat icon={BookOpen} value={String(enrolled.length)} label="Courses enrolled" tone="bg-sky-50 text-sky-700" />
      </ul>

      <div className="mt-6 grid gap-5 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardBody>
            <h2 className="text-lg font-bold">Continue learning</h2>
            {resume ? (
              <div className="mt-4 flex flex-col gap-4 sm:flex-row">
                <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-xl sm:w-48">
                  <LandscapeArt variant={VARIANT[resumeCourse?.course.class?.grade ?? 9] ?? "hills"} />
                  <span className="absolute inset-0 flex items-center justify-center bg-forest-950/20">
                    <PlayCircle className="h-10 w-10 text-white drop-shadow" aria-hidden />
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <span className="rounded-pill bg-brand-100 px-2.5 py-0.5 text-xs font-semibold text-brand-800">{resume.courseTitle}</span>
                  <p className="mt-2 text-lg font-bold leading-snug">{resume.lessonTitle}</p>
                  <p className="text-sm text-forest-600">{resume.unitTitle}</p>
                  {resumeCourse && <ProgressBar className="mt-3" progress={resumeCourse.progress} />}
                  <Link href={`/tutorials/${resume.lessonId}`} className={buttonClasses("primary", "md", "mt-4")}>
                    Continue learning <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="mt-4">
                <EmptyState
                  icon={PlayCircle}
                  title="Nothing in progress yet"
                  description={enrolled.length === 0 ? "Enrol in a course and open a lesson to start learning." : "Open a lesson from one of your courses to start learning."}
                />
              </div>
            )}
          </CardBody>
        </Card>

        <Card className="lg:col-span-2">
          <CardBody>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold">Upcoming assessments</h2>
              <Link href="/dashboard/student/assessments" className="text-sm font-semibold text-brand-700 hover:underline">View all</Link>
            </div>
            {upcoming.length === 0 ? (
              <p className="mt-4 text-sm text-forest-600">No pending assessments right now.</p>
            ) : (
              <ul className="mt-3 divide-y divide-sage-100">
                {upcoming.slice(0, 3).map((a) => (
                  <li key={a.id}>
                    <Link href={`/dashboard/student/assessments/${a.id}`} className="flex items-center gap-3 py-3 hover:bg-sage-50">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                        <ClipboardList className="h-4 w-4" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold">{a.title}</span>
                        <span className="block truncate text-xs text-forest-500">{a.courseTitle}</span>
                      </span>
                      <span className="flex shrink-0 items-center gap-1 text-xs text-forest-600">
                        <CalendarClock className="h-3.5 w-3.5" aria-hidden />
                        {a.closesAt ? dateFmt.format(new Date(a.closesAt)) : a.availability === "upcoming" ? "Soon" : "Open"}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>
      </div>

      <section aria-labelledby="game-progress-h" className="mt-8">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div><h2 id="game-progress-h" className="text-lg font-bold">Geography Lab progress</h2><p className="text-sm text-forest-600">Your most recent game results.</p></div>
          <Link href="/geography-lab#games" className="text-sm font-semibold text-brand-700 hover:underline">Explore games</Link>
        </div>
        <Card><CardBody>
          {gameAttemptsResult.error ? <p className="text-sm text-amber-800">Game progress sync is not available yet. The platform administrator must apply the learning activity migration.</p> : gameAttempts.length === 0 ? <p className="text-sm text-forest-600">Your completed Geo Detective and Flag Challenge results will appear here.</p> : (
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{gameAttempts.map((attempt) => <li key={attempt.id} className="rounded-xl bg-sage-50 p-3"><p className="text-sm font-semibold">{attempt.game_key === "flag_challenge" ? "Flag Challenge" : "Geo Detective"}</p><p className="mt-1 text-lg font-extrabold text-brand-700">{attempt.score} / {attempt.max_score}</p><p className="text-xs text-forest-500">{dateFmt.format(new Date(attempt.created_at))}</p></li>)}</ul>
          )}
        </CardBody></Card>
      </section>

      <div className="mt-8 grid gap-5 xl:grid-cols-5">
        <section aria-labelledby="activity-h" className="xl:col-span-3">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <h2 id="activity-h" className="text-lg font-bold">Recent learning activity</h2>
              <p className="text-sm text-forest-600">Your latest lessons and practice sessions.</p>
            </div>
            <Clock3 className="h-5 w-5 text-forest-400" aria-hidden />
          </div>
          <Card>
            {activityItems.length === 0 ? (
              <CardBody><p className="text-sm text-forest-600">Your activity will appear here as you study lessons and complete practice games.</p></CardBody>
            ) : (
              <ul className="divide-y divide-sage-100">
                {activityItems.map((item) => (
                  <li key={item.id}>
                    <Link href={item.href} className="flex min-h-16 items-center gap-3 px-4 py-3 transition hover:bg-sage-50 sm:px-5">
                      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.kind === "game" ? "bg-amber-50 text-amber-700" : "bg-brand-50 text-brand-700"}`}>
                        {item.kind === "game" ? <Medal className="h-4 w-4" aria-hidden /> : <BookOpen className="h-4 w-4" aria-hidden />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[11px] font-semibold uppercase tracking-wide text-forest-500">{item.label}</span>
                        <span className="block truncate text-sm font-semibold text-forest-950">{item.title}</span>
                        <span className="block truncate text-xs text-forest-500">{item.detail}</span>
                      </span>
                      <span className="shrink-0 text-right text-[11px] text-forest-500">{dateFmt.format(new Date(item.at))}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </section>

        <section aria-labelledby="milestones-h" className="xl:col-span-2">
          <div className="mb-3">
            <h2 id="milestones-h" className="text-lg font-bold">Learning milestones</h2>
            <p className="text-sm text-forest-600">Small goals based on your real learning activity.</p>
          </div>
          <Card><CardBody className="space-y-3">
            {milestones.map((milestone) => (
              <div key={milestone.title} className="flex items-start gap-3">
                <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${milestone.reached ? "bg-emerald-100 text-emerald-700" : "bg-sage-100 text-forest-400"}`}>
                  {milestone.reached ? <CheckCircle2 className="h-4 w-4" aria-hidden /> : <Sparkles className="h-4 w-4" aria-hidden />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block text-sm font-semibold ${milestone.reached ? "text-forest-950" : "text-forest-700"}`}>{milestone.title}</span>
                  <span className="block text-xs text-forest-500">{milestone.detail}</span>
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wide text-forest-500">{milestone.reached ? "Done" : "Next"}</span>
              </div>
            ))}
            <p className="border-t border-sage-100 pt-3 text-[11px] leading-5 text-forest-500">Milestones are calculated from your course, assessment and activity records. They are not formal grades or certificates.</p>
          </CardBody></Card>
        </section>
      </div>

      <section aria-labelledby="courses-h" className="mt-8">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id="courses-h" className="text-lg font-bold">My enrolled courses</h2>
          <Link href="/dashboard/student/courses" className="text-sm font-semibold text-brand-700 hover:underline">View all</Link>
        </div>
        {enrolled.length === 0 ? (
          <>
            <EmptyState icon={BookX} title="You haven't enrolled in any courses" description="Browse the published Geography and Economics courses and enrol to see them here." />
            <div className="mt-4">
              <Link href="/dashboard/student/courses" className={buttonClasses("secondary", "md")}>Browse courses</Link>
            </div>
          </>
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {enrolled.slice(0, 4).map((e) => (
              <li key={e.course.id}>
                <CourseCard course={e.course} progress={e.progress} enrolled />
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
