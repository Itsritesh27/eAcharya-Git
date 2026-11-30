import type { Metadata } from "next";
import { BarChart3, ShieldAlert } from "lucide-react";

import { AssessmentAnalytics, type AssessmentAnalyticsRow } from "@/components/reports/assessment-analytics";
import { AdvancedAssessmentAnalytics, type QuestionAnalysisRow, type StudentProgressRow } from "@/components/reports/advanced-assessment-analytics";
import { Card, CardBody } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { LearningGameAnalytics, type LearningGameAttemptRow } from "@/components/reports/learning-game-analytics";
import { EmptyState } from "@/components/ui/empty-state";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Assessment analytics & reports" };
export const dynamic = "force-dynamic";

export default async function TeacherAnalyticsPage() {
  const session = await requireRole("teacher");
  const supabase = await createClient();
  // Base and advanced analytics are independent: missing advanced RPCs should not
  // break the existing assessment summary cards.
  const [baseResult, studentResult, questionResult, gameResult] = await Promise.all([
    supabase.rpc("get_teacher_assessment_analytics"),
    supabase.rpc("get_teacher_student_progress"),
    supabase.rpc("get_teacher_question_analysis"),
    supabase.rpc("get_teacher_game_attempts", { p_limit: 50 }),
  ]);
  const { data, error } = baseResult;
  const rows = (Array.isArray(data) ? data : []) as AssessmentAnalyticsRow[];
  // Freeze the release-policy evaluation time across server render and hydration.
  const evaluatedAt = new Date().toISOString();
  const studentRows = (Array.isArray(studentResult.data) ? studentResult.data : []) as StudentProgressRow[];
  const questionRows = (Array.isArray(questionResult.data) ? questionResult.data : []) as QuestionAnalysisRow[];
  const gameRows = (Array.isArray(gameResult.data) ? gameResult.data : []) as LearningGameAttemptRow[];

  if (error) {
    // Keep the database message out of the browser; the code is enough to
    // correlate this failure with Supabase logs during development.
    console.error("[teacher-analytics] RPC failed", { code: error.code });
  }
  if (studentResult.error) {
    console.error("[teacher-analytics] student progress RPC failed", { code: studentResult.error.code });
  }
  if (questionResult.error) {
    console.error("[teacher-analytics] question analysis RPC failed", { code: questionResult.error.code });
  }
  if (gameResult.error) {
    console.error("[teacher-analytics] learning game RPC failed", { code: gameResult.error.code });
  }

  return (
    <>
      <PageHeader eyebrow="Teacher workspace" title="Analytics & reports" description="Review assessment results, grading progress and formative Geography Lab practice activity for students in your assigned courses." />
      {error ? (
        <Card>
          <CardBody>
            <div className="flex gap-3">
              <ShieldAlert className="mt-1 h-5 w-5 shrink-0 text-amber-700" aria-hidden />
              <div>
                <h2 className="font-semibold">Analytics are unavailable</h2>
                <p className="mt-1 text-sm text-forest-600">The analytics request failed. Check the server terminal for the diagnostic code and verify teacher access and the Phase G migration.</p>
              </div>
            </div>
          </CardBody>
        </Card>
      ) : rows.length === 0 ? (
        <EmptyState icon={BarChart3} title="No assessment analytics yet" description="Assessment and attempt summaries will appear here when assessments have been created." />
      ) : (
        <AssessmentAnalytics rows={rows} evaluatedAt={evaluatedAt} />
      )}
      <AdvancedAssessmentAnalytics
        studentRows={studentRows}
        questionRows={questionRows}
        studentError={Boolean(studentResult.error)}
        questionError={Boolean(questionResult.error)}
      />
      <section className="mt-10 space-y-3" aria-labelledby="game-activity-heading">
        <div><h2 id="game-activity-heading" className="text-xl font-extrabold">Geography Lab practice</h2><p className="mt-1 text-sm text-forest-600">Formative game attempts from students enrolled in courses assigned to you. These are not graded assessments.</p></div>
        {gameResult.error ? <Card><CardBody><p className="text-sm text-amber-800">Game activity reporting is not available until the platform activity migration is applied.</p></CardBody></Card> : <LearningGameAnalytics rows={gameRows} emptyText="No Geography Lab game attempts from your assigned students yet." />}
      </section>
      <p className="mt-6 text-xs text-forest-500">Assessment reports exclude answers awaiting grading. Game scores are practice records and must not be used as formal grades.</p>
    </>
  );
}
