import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { BackToAdmin, QueueFilters, ReportQueue, StatusCounts } from "@/components/forum/moderation-sections";
import { PageHeader } from "@/components/ui/page-header";
import { requireRole } from "@/lib/auth/session";
import { parsePage } from "@/lib/forum/categories";
import {
  canModerateForum, parseReasonFilter, parseReportSort, parseStatusParam, parseTypeFilter, type ReportFilters,
} from "@/lib/forum/moderation";
import { getStatusCounts, listReports } from "@/lib/forum/moderation-data";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Forum reports" };
export const dynamic = "force-dynamic";

type Params = { status?: string; type?: string; reason?: string; sort?: string; page?: string };
const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);

export default async function ForumReportsPage({ searchParams }: { searchParams: Promise<Params> }) {
  // Server-side guard: signed-out visitors go to sign-in, students and teachers to their own dashboards.
  const session = await requireRole("admin");
  // Same rule the database applies (can_moderate_forum). Redundant today, and keeps this page correct if the rule is widened.
  if (!canModerateForum(session.profile.role)) redirect("/dashboard");

  const sp = await searchParams;
  const filters: ReportFilters = {
    status: parseStatusParam(one(sp.status)),
    type: parseTypeFilter(one(sp.type)),
    reason: parseReasonFilter(one(sp.reason)),
    sort: parseReportSort(one(sp.sort)),
    page: parsePage(one(sp.page)),
  };

  const supabase = await createClient();
  const [counts, result] = await Promise.all([getStatusCounts(supabase), listReports(supabase, filters)]);

  return (
    <>
      <PageHeader eyebrow="Administration" title="Forum reports" description="Review member reports. Hiding content is reversible; every moderation action is recorded." breadcrumbs={[{ label: "Admin overview", href: "/dashboard/admin" }, { label: "Forum reports" }]} action={<BackToAdmin />} />
      <div className="mt-6"><StatusCounts counts={counts} filters={filters} /></div>
      <QueueFilters filters={filters} />
      <ReportQueue result={result} filters={filters} />
    </>
  );
}
