import type { Metadata } from "next";
import Link from "next/link";
import { FilePlus2 } from "lucide-react";

import { CourseCover } from "@/components/curriculum/course-cover";
import { buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { PageHeader } from "@/components/ui/page-header";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "All Courses" };
export const dynamic = "force-dynamic";

type Row = { id: string; title: string; slug: string; description: string; status: string; thumbnail_url: string | null; class: { grade: number } | { grade: number }[] | null; subject: { name: string; slug?: string } | { name: string; slug?: string }[] | null };

export default async function TeacherCoursesPage() {
  await requireRole("teacher");
  const supabase = await createClient();
  const { data } = await supabase
    .from("courses")
    .select("id, title, slug, description, status, thumbnail_url, class:classes(grade), subject:subjects(name, slug)")
    .order("created_at", { ascending: false });
  const courses = (data ?? []) as unknown as Row[];

  return (
    <>
      <PageHeader title="All courses" description="Browse every class and course. You can add chapters, videos and learning resources to any course." action={<Link href="/dashboard/teacher/courses/new" className={buttonClasses("primary", "md")}><FilePlus2 className="h-4 w-4" aria-hidden /> Create course</Link>} />
      <div className="mt-8">
        {courses.length === 0 ? (
          <EmptyState icon={FilePlus2} title="No courses available" description="There are currently no courses in the catalogue." />
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((c) => {
              const grade = (Array.isArray(c.class) ? c.class[0]?.grade : c.class?.grade) ?? 9;
              const subject = Array.isArray(c.subject) ? c.subject[0] : c.subject;
              return (
                <li key={c.id} className="group overflow-hidden rounded-2xl border border-sage-200 bg-white shadow-card transition hover:-translate-y-1 hover:border-brand-300 hover:shadow-lift">
                  <div className="aspect-[1.95/1]"><CourseCover grade={grade} subject={subject} courseTitle={c.title} thumbnailUrl={c.thumbnail_url} /></div>
                  <div className="p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-brand-700">Class {grade}{subject?.name ? ` · ${subject.name}` : ""}</span>
                      <StatusBadge label={c.status === "published" ? "Published" : "Draft"} tone={c.status === "published" ? "success" : "warning"} />
                    </div>
                    <p className="mt-2 font-bold leading-snug text-forest-950">
                      {c.status === "published" ? <Link href={`/courses/${c.slug}`} className="hover:text-brand-700">{c.title}</Link> : c.title}
                    </p>
                    <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-forest-600">{c.description}</p>
                    <div className="mt-3 border-t border-sage-100 pt-3 text-xs font-semibold text-forest-500">{c.status === "published" ? "Live in course catalogue" : "Draft · not visible to students"}</div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}
