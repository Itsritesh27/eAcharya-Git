import { cn } from "@/lib/utils/cn";

const variants: Record<string, string> = {
  published: "bg-emerald-50 text-emerald-800",
  draft: "bg-amber-50 text-amber-800",
  active: "bg-emerald-50 text-emerald-800",
  pending: "bg-amber-50 text-amber-800",
  completed: "bg-sky-50 text-sky-800",
  flagged: "bg-red-50 text-red-800",
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const normalised = status.toLowerCase().replaceAll(" ", "_");
  return <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold capitalize", variants[normalised] ?? "bg-sage-100 text-forest-700", className)}>{status.replaceAll("_", " ")}</span>;
}
