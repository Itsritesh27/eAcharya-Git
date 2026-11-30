"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSessionProfile } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { GEO_DETECTIVE_MISSIONS } from "@/lib/learning-games/geo-detective";

const attemptSchema = z.object({
  gameKey: z.enum(["flag_challenge", "geo_detective"]),
  mode: z.enum(["practice", "challenge"]),
  score: z.number().int().min(0).max(20000),
  correctCount: z.number().int().min(0).max(40),
  questionCount: z.number().int().min(1).max(40),
  levelNumber: z.number().int().min(1).max(4).nullable(),
  durationSeconds: z.number().int().min(0).max(86400),
});

export type GameAttemptInput = z.infer<typeof attemptSchema>;
export type GameAttemptSaveResult = { ok: true } | { ok: false; reason: "sign_in" | "student_only" | "invalid_attempt" | "save_failed" };

const GEO_DETECTIVE_MAX_SCORE = GEO_DETECTIVE_MISSIONS.reduce(
  (total, _mission, index) => total + 100 + Math.min(20, index * 5),
  0,
);

/**
 * Stores a student's formative practice result. These scores are deliberately
 * not used for grades or assessment decisions; client games are not exam-secure.
 */
export async function recordLearningGameAttemptAction(input: GameAttemptInput): Promise<GameAttemptSaveResult> {
  const parsed = attemptSchema.safeParse(input);
  if (!parsed.success) return { ok: false, reason: "invalid_attempt" };

  const data = parsed.data;
  const session = await getSessionProfile();
  if (!session) return { ok: false, reason: "sign_in" };
  if (session.profile.role !== "student") return { ok: false, reason: "student_only" };

  const validFlag = data.gameKey === "flag_challenge"
    && data.questionCount === 8
    && data.levelNumber !== null
    && data.correctCount <= 8
    && data.score === data.correctCount * 100;
  const validDetective = data.gameKey === "geo_detective"
    && data.questionCount === GEO_DETECTIVE_MISSIONS.length
    && data.levelNumber === null
    && data.score <= GEO_DETECTIVE_MAX_SCORE;
  if ((!validFlag && !validDetective) || data.correctCount > data.questionCount) {
    return { ok: false, reason: "invalid_attempt" };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.from("activity_attempts").insert({
      student_id: session.userId,
      game_key: data.gameKey,
      mode: data.mode,
      score: data.score,
      max_score: data.gameKey === "flag_challenge" ? 800 : GEO_DETECTIVE_MAX_SCORE,
      correct_count: data.correctCount,
      question_count: data.questionCount,
      level_number: data.levelNumber,
      duration_seconds: data.durationSeconds,
      completed: true,
    });
    if (error) return { ok: false, reason: "save_failed" };
  } catch {
    return { ok: false, reason: "save_failed" };
  }

  revalidatePath("/geography-lab");
  revalidatePath("/dashboard/student");
  revalidatePath("/dashboard/teacher/analytics");
  revalidatePath("/dashboard/admin/activities");
  return { ok: true };
}
