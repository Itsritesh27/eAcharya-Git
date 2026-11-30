import { Skeleton } from "@/components/ui/skeleton";

export default function TeacherAssessmentsLoading() {
  return (
    <div className="space-y-5" role="status" aria-label="Loading assessments">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="h-4 w-80" />
      <Skeleton className="h-28" /><Skeleton className="h-28" /><Skeleton className="h-28" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}
