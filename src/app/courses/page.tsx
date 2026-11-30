import type { Metadata } from "next";
import Link from "next/link";
import { BookX, Search, SlidersHorizontal, Sparkles, X } from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { CourseCard } from "@/components/curriculum/course-card";
import { EmptyState } from "@/components/ui/empty-state";
import { getPublishedCourses } from "@/lib/data/curriculum";
import { cn } from "@/lib/utils/cn";
import { SUBJECTS, parseSubject, subjectName } from "@/lib/subjects";

export const metadata: Metadata = { title: "Explore courses" };

const GRADES = [9, 10, 11, 12] as const;

type Filters = { grade?: number; subject?: string; q?: string };
function hrefFor(filters: Filters) {
  const params = new URLSearchParams();
  if (filters.grade) params.set("grade", String(filters.grade));
  if (filters.subject) params.set("subject", filters.subject);
  if (filters.q) params.set("q", filters.q);
  const query = params.toString();
  return query ? `/courses?${query}` : "/courses";
}

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ grade?: string; subject?: string; q?: string }>;
}) {
  const { grade: gradeParam, subject: subjectParam, q: queryParam } = await searchParams;
  const parsed = Number(gradeParam);
  const grade = GRADES.includes(parsed as (typeof GRADES)[number]) ? parsed : undefined;
  const subject = parseSubject(subjectParam);
  const query = (queryParam ?? "").trim().slice(0, 80);
  const allCourses = await getPublishedCourses(grade, subject);
  const normalisedQuery = query.toLocaleLowerCase();
  const courses = normalisedQuery
    ? allCourses.filter((course) => `${course.title} ${course.description} ${course.subject?.name ?? ""}`.toLocaleLowerCase().includes(normalisedQuery))
    : allCourses;
  const selectedLabel = [subject ? subjectName(subject) : null, grade ? `Class ${grade}` : null].filter(Boolean).join(" · ");

  return (
    <PageShell>
      <div className="container-page py-8 sm:py-12">
        <section className="relative isolate overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-forest-950 via-[#124B43] to-[#23735C] px-5 py-8 text-white shadow-[0_20px_60px_rgba(10,31,23,0.15)] sm:px-8 sm:py-10">
          <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-24 h-72 w-72 rounded-full border border-white/10" />
          <div aria-hidden="true" className="pointer-events-none absolute -right-2 -top-16 h-56 w-56 rounded-full border border-white/10" />
          <div aria-hidden="true" className="pointer-events-none absolute bottom-0 right-28 h-40 w-40 rounded-full bg-brand-300/10 blur-3xl" />
          <div className="relative max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-100"><Sparkles className="h-3.5 w-3.5" aria-hidden /> eAcharya learning library</p>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">Find your next learning journey.</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-white/75 sm:text-base">Explore NCERT-aligned Geography and Economics courses for Classes 9–12, with chapter guides, video lessons, resources and practice activities.</p>
            <form action="/courses" method="get" role="search" className="mt-6 flex max-w-2xl flex-col gap-2 rounded-2xl bg-white p-2 shadow-lg sm:flex-row">
              {grade && <input type="hidden" name="grade" value={grade} />}
              {subject && <input type="hidden" name="subject" value={subject} />}
              <label htmlFor="course-search" className="sr-only">Search courses</label>
              <div className="flex min-w-0 flex-1 items-center gap-2 px-2">
                <Search className="h-5 w-5 shrink-0 text-forest-500" aria-hidden />
                <input id="course-search" name="q" defaultValue={query} placeholder="Search by course, subject or topic" className="h-11 min-w-0 flex-1 border-0 bg-transparent text-sm text-forest-950 outline-none placeholder:text-forest-500 focus:ring-0" />
              </div>
              <button type="submit" className="inline-flex h-11 items-center justify-center rounded-xl bg-brand-700 px-6 text-sm font-bold text-white transition hover:bg-brand-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500">Search courses</button>
            </form>
          </div>
        </section>

        <div className="mt-8 grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
          <aside className="h-fit rounded-2xl border border-sage-200 bg-white p-4 shadow-card lg:sticky lg:top-24" aria-label="Course filters">
            <div className="flex items-center gap-2 text-sm font-bold text-forest-900"><SlidersHorizontal className="h-4 w-4 text-brand-700" aria-hidden /> Refine courses</div>
            <div className="mt-5">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-forest-500">Subject</p>
              <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
                {[undefined, ...SUBJECTS.map((item) => item.slug)].map((item) => {
                  const active = item === subject;
                  return <Link key={item ?? "all-subjects"} href={hrefFor({ grade, subject: item, q: query })} aria-current={active ? "page" : undefined} className={cn("rounded-xl border px-3 py-2 text-sm font-semibold transition", active ? "border-brand-700 bg-brand-50 text-brand-800" : "border-sage-200 text-forest-700 hover:border-brand-300 hover:bg-sage-50")}>{item ? subjectName(item) : "All subjects"}</Link>;
                })}
              </div>
            </div>
            <div className="mt-5 border-t border-sage-100 pt-5">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-forest-500">Class</p>
              <div className="grid grid-cols-4 gap-2 lg:grid-cols-2">
                {[undefined, ...GRADES].map((item) => {
                  const active = item === grade;
                  return <Link key={item ?? "all-grades"} href={hrefFor({ subject, grade: item, q: query })} aria-current={active ? "page" : undefined} className={cn("flex min-h-10 items-center justify-center rounded-xl border text-sm font-semibold transition", active ? "border-brand-700 bg-brand-700 text-white" : "border-sage-200 text-forest-700 hover:border-brand-300 hover:bg-sage-50")}>{item ? item : "All"}</Link>;
                })}
              </div>
            </div>
            {(subject || grade || query) && <Link href="/courses" className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 hover:underline"><X className="h-3.5 w-3.5" aria-hidden /> Clear all filters</Link>}
          </aside>

          <section aria-labelledby="course-results-heading" className="min-w-0">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-700">Course catalogue</p>
                <h2 id="course-results-heading" className="mt-1 text-xl font-extrabold text-forest-950 sm:text-2xl">{subject ? `${subjectName(subject)} courses` : "Explore all courses"}</h2>
                <p className="mt-1 text-sm text-forest-600">{courses.length} {courses.length === 1 ? "course" : "courses"}{selectedLabel ? ` · ${selectedLabel}` : " available"}{query ? ` · matching “${query}”` : ""}</p>
              </div>
              {(subject || grade || query) && <Link href="/courses" className="text-sm font-semibold text-brand-700 hover:underline">Reset view</Link>}
            </div>
            {courses.length === 0 ? (
              <EmptyState icon={BookX} title={query ? "No courses match your search" : "No published courses yet"} description={query ? "Try a different course title, subject or topic, or clear some filters." : grade ? `There are no published ${subject ? subjectName(subject) + " " : ""}courses for Class ${grade} yet. Please check back soon.` : subject ? `No ${subjectName(subject)} courses have been published yet. Please check back soon.` : "No courses have been published yet. Please check back soon."} />
            ) : (
              <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {courses.map((course) => <li key={course.id}><CourseCard course={course} /></li>)}
              </ul>
            )}
          </section>
        </div>
      </div>
    </PageShell>
  );
}
