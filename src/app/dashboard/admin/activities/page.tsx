import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LearningGameAnalytics, type LearningGameAttemptRow } from "@/components/reports/learning-game-analytics";
import { Card, CardBody } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Learning activity monitor" };
export const dynamic = "force-dynamic";

export default async function AdminActivitiesPage() {
  await requireRole("admin");
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_teacher_game_attempts", { p_limit: 100 });
  const rows = (Array.isArray(data) ? data : []) as LearningGameAttemptRow[];
  return (
    <>
      <Link href="/dashboard/admin" className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:underline"><ArrowLeft className="h-4 w-4"/> Admin overview</Link>
      <PageHeader eyebrow="Platform monitoring" title="Learning activity monitor" description="Review formative Geography Lab game attempts across the platform. These are practice records, not graded scores." />
      {error ? <Card><CardBody><p className="text-sm text-amber-800">Activity data is unavailable. Apply the learning activity migration and verify administrator permissions.</p></CardBody></Card> : <LearningGameAnalytics rows={rows} emptyText="No student game attempts have been recorded yet."/>}
    </>
  );
}
