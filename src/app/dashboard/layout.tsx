import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { getSessionProfile } from "@/lib/auth/session";

/** One shared authenticated shell for every dashboard route. Individual pages still enforce their own role. */
export default async function DashboardLayout({ children }: { children: ReactNode }) {
  // Each route keeps its existing requireRole/requireSession guard so a deep
  // link still returns a signed-out user to the requested page after sign-in.
  const session = await getSessionProfile();
  return session ? <DashboardShell session={session}>{children}</DashboardShell> : <>{children}</>;
}
