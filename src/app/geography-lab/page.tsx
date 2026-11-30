import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { ActivityGrid, GamesSection, LabHero, ProgressPanel, ToolCards } from "@/components/geography-lab/sections";
import { getViewer } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { activitiesForGrade, parseGrade } from "@/lib/geography-lab/catalogue";

export const metadata: Metadata = { title: "Geography Lab" };
export const dynamic = "force-dynamic";

export default async function GeographyLabPage({
  searchParams,
}: {
  searchParams: Promise<{ grade?: string }>;
}) {
  const { grade: gradeParam } = await searchParams;
  const grade = parseGrade(gradeParam);
  // Public page. A student can read only their own game attempts under RLS.
  const viewer = await getViewer();
  let attempts: { id: string; game_key: string; score: number; max_score: number; created_at: string }[] = [];
  let attemptsUnavailable = false;
  if (viewer?.role === "student") {
    try {
      const supabase = await createClient();
      const result = await supabase.from("activity_attempts")
        .select("id, game_key, score, max_score, created_at")
        .eq("student_id", viewer.userId)
        .order("created_at", { ascending: false })
        .limit(8);
      attemptsUnavailable = Boolean(result.error);
      attempts = (result.data ?? []) as typeof attempts;
    } catch {
      attemptsUnavailable = true;
    }
  }

  return (
    <PageShell>
      <LabHero />
      <GamesSection />
      <ToolCards />
      <ActivityGrid activities={activitiesForGrade(grade)} selected={grade} />
      <ProgressPanel role={viewer?.role ?? null} attempts={attempts} attemptsUnavailable={attemptsUnavailable} />
    </PageShell>
  );
}
