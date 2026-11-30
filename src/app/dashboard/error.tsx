"use client";

import { DashboardErrorState } from "@/components/dashboard/dashboard-error-state";

export default function DashboardError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <DashboardErrorState title="The dashboard could not load" reset={reset} />;
}
