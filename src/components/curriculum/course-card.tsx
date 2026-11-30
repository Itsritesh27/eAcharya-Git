import Link from "next/link";
import { ArrowRight, BookOpen, PlayCircle } from "lucide-react";
import { CourseCover } from "@/components/curriculum/course-cover";
import { ProgressBar } from "@/components/learning/progress-bar";
import { courseCounts, type CourseWithClass } from "@/lib/data/curriculum";
import type { CourseProgress } from "@/lib/learning/progress";

export function CourseCard({
  course,
  progress,
  enrolled = false,
  cta,
}: {
  course: CourseWithClass;
  progress?: CourseProgress;
  enrolled?: boolean;
  cta?: React.ReactNode;
}) {
  const grade = course.class?.grade ?? 9;
  const { unitCount, lessonCount } = courseCounts(course);
  const subject = course.subject ?? null;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-sage-200/90 bg-white shadow-[0_2px_8px_rgba(10,31,23,0.04)] transition duration-300 hover:-translate-y-1 hover:border-brand-300 hover:shadow-[0_16px_40px_rgba(10,31,23,0.12)]">
      <div className="relative aspect-[1.95/1] overflow-hidden">
        <CourseCover grade={grade} subject={subject} courseTitle={course.title} thumbnailUrl={course.thumbnail_url} />
        {enrolled && <span className="absolute right-3 top-3 z-10 inline-flex items-center gap-1 rounded-full border border-white/25 bg-forest-950/75 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm backdrop-blur"><span className="h-1.5 w-1.5 rounded-full bg-emerald-300" /> Enrolled</span>}
      </div>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-bold text-brand-800 ring-1 ring-inset ring-brand-100">Class {grade}</span>
          {subject?.name && <span className="text-xs font-medium text-forest-500">{subject.name}</span>}
        </div>
        <h3 className="mt-3 text-[17px] font-bold leading-snug tracking-tight text-forest-950">
          <Link href={`/courses/${course.slug}`} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-brand-500">
            {course.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-forest-600">{course.description}</p>
        <div className="mt-4 flex items-center gap-4 border-t border-sage-100 pt-3 text-xs font-medium text-forest-500">
          <span className="inline-flex items-center gap-1.5"><BookOpen className="h-3.5 w-3.5 text-brand-700" aria-hidden />{unitCount} {unitCount === 1 ? "unit" : "units"}</span>
          <span className="inline-flex items-center gap-1.5"><PlayCircle className="h-3.5 w-3.5 text-brand-700" aria-hidden />{lessonCount} {lessonCount === 1 ? "lesson" : "lessons"}</span>
        </div>
        {progress && <ProgressBar progress={progress} className="mt-4" />}
        <div className="relative z-10 mt-auto flex items-center justify-between pt-4">
          {cta ?? <span className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700">{enrolled ? "Continue learning" : "Explore course"}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden /></span>}
        </div>
      </div>
    </article>
  );
}
