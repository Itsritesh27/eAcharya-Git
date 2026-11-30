import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Card, CardBody } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Administrator audit log" };
export const dynamic = "force-dynamic";

type AuditRow = { id: string; actor_id: string | null; entity_type: string; entity_id: string; action: string; before_data: Record<string, unknown> | null; after_data: Record<string, unknown> | null; created_at: string };

export default async function AdminAuditLogPage() {
  await requireRole("admin");
  const supabase = await createClient();
  const { data, error } = await supabase.from("admin_audit_logs").select("id, actor_id, entity_type, entity_id, action, before_data, after_data, created_at").order("created_at", { ascending: false }).limit(100);
  const rows = (data ?? []) as AuditRow[];
  const actorIds = [...new Set(rows.map((row) => row.actor_id).filter((id): id is string => Boolean(id)))];
  const { data: actorData } = actorIds.length ? await supabase.from("profiles").select("id, full_name").in("id", actorIds) : { data: [] as { id: string; full_name: string }[] };
  const actors = new Map((actorData ?? []).map((actor) => [actor.id, actor.full_name]));
  return (
    <>
      <Link href="/dashboard/admin" className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:underline"><ArrowLeft className="h-4 w-4"/> Admin overview</Link>
      <PageHeader eyebrow="Platform accountability" title="Audit log" description="Recent course assignment, publication and account-role changes." />
      {error ? <Card><CardBody><p className="text-sm text-amber-800">The audit log is not available until its database migration has been applied.</p></CardBody></Card> : rows.length === 0 ? <Card><CardBody><p className="text-sm text-forest-600">No administrative changes have been recorded yet.</p></CardBody></Card> : (
        <div className="overflow-x-auto rounded-card border border-sage-200 bg-white shadow-card"><table className="w-full min-w-[720px] text-left text-sm"><caption className="sr-only">Administrator change history</caption><thead className="border-b border-sage-200 bg-sage-50 text-xs uppercase tracking-wide text-forest-600"><tr><th className="px-4 py-3">Time</th><th className="px-4 py-3">Actor</th><th className="px-4 py-3">Action</th><th className="px-4 py-3">Details</th></tr></thead><tbody className="divide-y divide-sage-100">{rows.map((row) => { const details = row.after_data ?? row.before_data ?? {}; const label = typeof details.title === "string" ? details.title : typeof details.full_name === "string" ? details.full_name : row.entity_id; return <tr key={row.id}><td className="whitespace-nowrap px-4 py-3 text-forest-600">{new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date(row.created_at))}</td><td className="px-4 py-3">{row.actor_id ? actors.get(row.actor_id) || "Administrator" : "System"}</td><td className="px-4 py-3"><span className="font-semibold capitalize">{row.action.replaceAll("_", " ")}</span><span className="ml-2 text-xs text-forest-500">{row.entity_type}</span></td><td className="max-w-sm truncate px-4 py-3 text-forest-700">{label}</td></tr>; })}</tbody></table></div>
      )}
    </>
  );
}
