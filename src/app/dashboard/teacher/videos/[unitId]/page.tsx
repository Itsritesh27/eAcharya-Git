import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";

import { SectionHeading } from "@/components/dashboard/welcome";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { VideoAdder } from "@/components/teacher-videos/video-adder";
import { VideoList } from "@/components/teacher-videos/video-list";
import { Card, CardBody } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/session";
import { getChapterDetail } from "@/lib/teacher-videos/data";

export const metadata: Metadata = { title: "Chapter videos" };
export const dynamic = "force-dynamic";

export default async function ChapterVideosPage({ params }: { params: Promise<{ unitId: string }> }) {
  const session = await requireRole("teacher");
  const { unitId } = await params;
  if (!z.string().uuid().safeParse(unitId).success) notFound();

  const chapter = await getChapterDetail(unitId, session.userId);
  if (!chapter) notFound();

  // Published courses allow adding new published lessons, but existing lesson edits/deletes stay locked.
  const existingLessonsLocked = chapter.courseStatus === "published";
  const playableCount = chapter.videos.filter((v) => v.key !== null).length;
  const existingKeys = chapter.videos.flatMap((v) => (v.key ? [v.key] : []));

  return (
    <>
      <PageHeader
        eyebrow="Video management"
        title={chapter.title}
        description={chapter.courseTitle}
        breadcrumbs={[{ label: "Dashboard", href: "/dashboard/teacher" }, { label: "Video content", href: "/dashboard/teacher/videos" }, { label: chapter.title }]}
        action={<StatusBadge label={chapter.courseStatus === "published" ? "Course published" : "Course draft"} tone={chapter.courseStatus === "published" ? "success" : "warning"} className="min-h-8 px-3 text-xs" />}
      />

      <Card className="mb-8 max-w-3xl">
        <CardBody>
          <VideoAdder unitId={chapter.unitId} existingKeys={existingKeys} publishedCourse={chapter.courseStatus === "published"} />
        </CardBody>
      </Card>

      <section aria-labelledby="in-chapter" className="max-w-3xl">
        <SectionHeading>
          <span id="in-chapter">Videos in this chapter ({playableCount})</span>
        </SectionHeading>
        <VideoList unitId={chapter.unitId} videos={chapter.videos} locked={existingLessonsLocked} currentUserId={session.userId} analyticsAvailable={chapter.analyticsAvailable} />
      </section>
    </>
  );
}
