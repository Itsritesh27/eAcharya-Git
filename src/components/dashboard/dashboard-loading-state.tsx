import { Skeleton } from "@/components/ui/skeleton";

/** Shared dashboard skeleton used by student, teacher and admin routes. */
export function DashboardLoadingState({ label = "Loading dashboard" }: { label?: string }) {
  return (
    <div className="space-y-6" role="status" aria-label={label}>
      <div className="space-y-2">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-9 w-64 max-w-full" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => <Skeleton key={index} className="h-20" />)}
      </div>
      <div className="grid gap-5 lg:grid-cols-5">
        <Skeleton className="h-64 lg:col-span-3" />
        <Skeleton className="h-64 lg:col-span-2" />
      </div>
      <Skeleton className="h-56" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}
