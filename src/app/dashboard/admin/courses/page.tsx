import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BookOpen, Users } from "lucide-react";
import { CourseManagementTable } from "@/components/admin/course-management-table";
import { Card, CardBody } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Course administration" };
export const dynamic = "force-dynamic";

type CourseDbRow = { id: string; title: string; status: "draft" | "published"; created_by: string | null; class: { grade: number } | { grade: number }[] | null; subject: { name: string } | { name: string }[] | null };

export default async function AdminCoursesPage({ searchParams }: { searchParams: Promise<{ error?: string; updated?: string }> }) {
  await requireRole("admin");
  const params = await searchParams;
  const supabase = await createClient();
  const [coursesResult, teachersResult] = await Promise.all([
    supabase.from("courses").select("id, title, status, created_by, class:classes(grade), subject:subjects(name)").order("title").limit(200),
    supabase.from("profiles").select("id, full_name").eq("role", "teacher").order("full_name").limit(500),
  ]);
  const one = <T,>(value: T | T[] | null): T | null => Array.isArray(value) ? value[0] ?? null : value;
  const courses = ((coursesResult.data ?? []) as unknown as CourseDbRow[]).map((course) => ({
    id: course.id, title: course.title, status: course.status, created_by: course.created_by,
    grade: one(course.class)?.grade ?? null, subject: one(course.subject)?.name ?? null,
  }));
  const teachers = (teachersResult.data ?? []) as { id: string; full_name: string }[];
  const published = courses.filter((course) => course.status === "published").length;
  const teacherIds = new Set(teachers.map((teacher) => teacher.id));
  const assigned = courses.filter((course) => course.created_by && teacherIds.has(course.created_by)).length;

  return (
    <>
      <Link href="/dashboard/admin" className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:underline"><ArrowLeft className="h-4 w-4"/> Admin overview</Link>
      <PageHeader eyebrow="Platform administration" title="Courses &amp; teacher assignments" description="Assign one lead teacher to each course and control whether the course is a draft or published." />
      <ul className="mb-6 grid gap-3 sm:grid-cols-3">
        {[{ label: "Total courses", value: courses.length, icon: BookOpen }, { label: "Published", value: published, icon: BookOpen }, { label: "Assigned to a teacher", value: assigned, icon: Users }].map((item) => { const Icon = item.icon; return <li key={item.label}><Card><CardBody className="flex items-center gap-3"><span className="rounded-xl bg-brand-50 p-3 text-brand-700"><Icon className="h-5 w-5"/></span><div><p className="text-2xl font-extrabold">{item.value}</p><p className="text-xs text-forest-600">{item.label}</p></div></CardBody></Card></li>; })}
      </ul>
      {params.updated === "1" && <div role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">Course assignment and publication settings were saved.</div>}
      {params.error && <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">{params.error === "teacher" ? "Select an active teacher account." : params.error === "invalid" ? "The submitted course settings were invalid." : "The course could not be updated. Verify the database migration and administrator permissions."}</div>}
      {coursesResult.error || teachersResult.error ? <Card><CardBody><p className="text-sm text-amber-800">Course administration could not load. Verify administrator access and the latest database migration.</p></CardBody></Card> : <CourseManagementTable courses={courses} teachers={teachers}/>}
      <p className="mt-4 text-xs text-forest-500">A lead teacher assignment uses the existing course owner field, so established teacher course workflows and analytics continue to use the same relationship.</p>
    </>
  );
}
