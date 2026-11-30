import type { SupabaseClient } from "@supabase/supabase-js";

const BUCKET = "assessment-files";
const SIGNED_URL_SECONDS = 60 * 60;

export interface AssessmentAttachmentView {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
}

export interface AttemptAnswerAttachmentView extends AssessmentAttachmentView {
  questionId: string;
}

type AttachmentRow = {
  id: string;
  storage_path: string;
  file_name: string;
  mime_type: string;
  size_bytes: number;
  question_id?: string;
};

async function signedView(
  supabase: SupabaseClient,
  row: AttachmentRow,
): Promise<AssessmentAttachmentView | null> {
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(row.storage_path, SIGNED_URL_SECONDS);
  if (error || !data?.signedUrl) return null;
  return { id: row.id, fileName: row.file_name, mimeType: row.mime_type, sizeBytes: row.size_bytes, url: data.signedUrl };
}

export async function loadAssessmentAttachmentViews(
  supabase: SupabaseClient,
  assessmentId: string,
): Promise<AssessmentAttachmentView[]> {
  const { data, error } = await supabase
    .from("assessment_attachments")
    .select("id, storage_path, file_name, mime_type, size_bytes")
    .eq("assessment_id", assessmentId)
    .order("created_at", { ascending: true });
  if (error || !data) return [];
  const views = await Promise.all((data as unknown as AttachmentRow[]).map((row) => signedView(supabase, row)));
  return views.filter((item): item is AssessmentAttachmentView => item !== null);
}

export async function loadAttemptAnswerAttachmentViews(
  supabase: SupabaseClient,
  attemptId: string,
): Promise<AttemptAnswerAttachmentView[]> {
  const { data, error } = await supabase
    .from("attempt_answer_attachments")
    .select("id, question_id, storage_path, file_name, mime_type, size_bytes")
    .eq("attempt_id", attemptId)
    .order("created_at", { ascending: true });
  if (error || !data) return [];
  const views = await Promise.all((data as unknown as AttachmentRow[]).map(async (row) => {
    const view = await signedView(supabase, row);
    return view ? { ...view, questionId: row.question_id ?? "" } : null;
  }));
  return views.filter((item): item is AttemptAnswerAttachmentView => item !== null);
}
