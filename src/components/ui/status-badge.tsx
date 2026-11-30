import { cn } from "@/lib/utils/cn";

type StatusTone = "success" | "warning" | "danger" | "info" | "neutral";

const TONES: Record<StatusTone, string> = {
  success: "border-emerald-200 bg-emerald-50 text-emerald-800",
  warning: "border-amber-200 bg-amber-50 text-amber-800",
  danger: "border-danger-600/25 bg-danger-50 text-danger-700",
  info: "border-sky-200 bg-sky-50 text-sky-800",
  neutral: "border-sage-200 bg-sage-50 text-forest-700",
};

export function StatusBadge({ label, tone = "neutral", className }: { label: string; tone?: StatusTone; className?: string }) {
  return (
    <span className={cn("inline-flex min-h-6 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold leading-4", TONES[tone], className)}>
      {label}
    </span>
  );
}
