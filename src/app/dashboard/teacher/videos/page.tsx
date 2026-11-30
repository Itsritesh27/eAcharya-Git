import type { Metadata } from "next";
import Link from "next/link";
import { MonitorPlay, Plus } from "lucide-react";

import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { requireRole } from "@/lib/auth/session";
import { getTeacherChapters } from "@/lib/teacher-videos/data";

export const metadata: Metadata = { title: "Video Content" };
export const dynamic = "force-dynamic";

const dateFormatter = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

export default async function TeacherVideosPage() {
  const session = await requireRole("teacher");
  const courses = await getTeacherChapters(session.userId);

  return (
    <>
      <PageHeader
        eyebrow="Teaching workspace"
        title="Video content"
        description="Choose any class, course and chapter to add or review lesson videos. Every teacher can contribute to every course."
        breadcrumbs={[{ label: "Dashboard", href: "/dashboard/teacher" }, { label: "Video content" }]}
        action={<ButtonLink href="/dashboard/teacher/courses" variant="secondary" className="w-full sm:w-auto"><Plus className="h-4 w-4" aria-hidden /> Browse courses</ButtonLink>}
      />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-brand-200 bg-brand-50/70 px-4 py-3 text-sm text-brand-900">
        <span className="font-semibold">Shared teaching access</span>
        <span className="text-brand-800">You can upload to any course. You can delete only videos you uploaded.</span>
      </div>

      {courses.length === 0 ? (
        <EmptyState icon={MonitorPlay} title="No courses are available" description="Courses will appear here when they have been added to the catalogue." />
      ) : (
        <div className="space-y-5">
          {courses.map((course) => (
            <section key={course.courseId} aria-label={course.title} className="overflow-hidden rounded-2xl border border-sage-200 bg-white shadow-card">
              <div className="flex flex-col gap-3 border-b border-sage-100 bg-gradient-to-r from-white to-sage-50/70 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-bold text-forest-950 sm:text-lg">{course.title}</h2>
                    <StatusBadge label={course.status === "published" ? "Published" : "Draft"} tone={course.status === "published" ? "success" : "warning"} />
                  </div>
                  <p className="mt-1 text-xs text-forest-600">
                    {[course.grade ? `Class ${course.grade}` : null, course.subject, `${course.chapters.length} chapters`, course.updatedAt ? `Course updated ${dateFormatter.format(new Date(course.updatedAt))}` : null].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <span className="shrink-0 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-forest-700 ring-1 ring-sage-200">
                  {course.chapters.reduce((total, chapter) => total + chapter.videoCount, 0)} videos
                </span>
              </div>

              {course.chapters.length === 0 ? (
                <div className="p-4 sm:p-5">
                  <p className="text-sm text-forest-600">This course has no chapters yet. Ask an administrator to add the chapter structure before uploading lessons.</p>
                </div>
              ) : (
                <ul className="divide-y divide-sage-100">
                  {course.chapters.map((chapter) => (
                    <li key={chapter.unitId}>
                      <Link href={`/dashboard/teacher/videos/${chapter.unitId}`} className="flex min-h-14 items-center gap-3 px-4 py-3 transition hover:bg-sage-50 sm:px-5">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700"><MonitorPlay className="h-4 w-4" aria-hidden /></span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-forest-900">{chapter.title}</span>
                          <span className="block text-xs text-forest-500">{chapter.lessonCount} lessons · {chapter.videoCount} videos</span>
                        </span>
                        <span className="inline-flex min-h-10 shrink-0 items-center gap-1 rounded-lg px-3 text-xs font-semibold text-brand-700 hover:bg-brand-50">Open chapter <span aria-hidden>→</span></span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      )}
    </>
  );
}
