import { Skeleton } from "@/components/ui/skeleton";

/** Student dashboard content skeleton inside the shared dashboard shell. */
export default function StudentLoading() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading student dashboard">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-4 w-80" />
      <div className="grid gap-5 lg:grid-cols-3">
        <Skeleton className="h-40 lg:col-span-2" />
        <Skeleton className="h-40" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <Skeleton className="h-64" /><Skeleton className="h-64" /><Skeleton className="h-64" />
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  );
}
