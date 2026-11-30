import { Card, CardBody } from "@/components/ui/card";

export type LearningGameAttemptRow = {
  id: string;
  student_id: string;
  student_name: string;
  game_key: string;
  mode: string;
  score: number;
  max_score: number;
  correct_count: number;
  question_count: number;
  level_number: number | null;
  duration_seconds: number;
  created_at: string;
};

function percent(value: number, max: number) {
  return max > 0 ? `${Math.round((value / max) * 100)}%` : "—";
}

export function LearningGameAnalytics({ rows, emptyText = "No completed learning-game attempts yet." }: { rows: LearningGameAttemptRow[]; emptyText?: string }) {
  if (!rows.length) return <Card><CardBody><p className="text-sm text-forest-600">{emptyText}</p></CardBody></Card>;
  return (
    <div className="overflow-x-auto rounded-card border border-sage-200 bg-white shadow-card">
      <table className="w-full min-w-[720px] text-left text-sm">
        <caption className="sr-only">Learning game practice results</caption>
        <thead className="border-b border-sage-200 bg-sage-50 text-xs uppercase tracking-wide text-forest-600">
          <tr><th className="px-4 py-3">Student</th><th className="px-4 py-3">Game</th><th className="px-4 py-3">Score</th><th className="px-4 py-3">Accuracy</th><th className="px-4 py-3">Completed</th></tr>
        </thead>
        <tbody className="divide-y divide-sage-100">
          {rows.map((row) => (
            <tr key={row.id}>
              <td className="px-4 py-3 font-semibold text-forest-950">{row.student_name || "Student"}</td>
              <td className="px-4 py-3">{row.game_key === "flag_challenge" ? "Flag Challenge" : "Geo Detective"}{row.level_number ? ` · Level ${row.level_number}` : ""}</td>
              <td className="px-4 py-3 font-semibold tabular-nums">{row.score} / {row.max_score}</td>
              <td className="px-4 py-3 tabular-nums">{row.correct_count}/{row.question_count} · {percent(row.correct_count, row.question_count)}</td>
              <td className="px-4 py-3 text-forest-600">{new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date(row.created_at))}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
