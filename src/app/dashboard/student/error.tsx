"use client";

import { DashboardErrorState } from "@/components/dashboard/dashboard-error-state";

export default function StudentError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <DashboardErrorState title="Your learning dashboard could not load" description="Your learning progress and saved data are safe. Please try again. If the problem continues, contact your teacher or the platform administrator." reset={reset} homeHref="/dashboard/student" homeLabel="Student dashboard" />;
}
