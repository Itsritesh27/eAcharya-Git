"use client";

import { useRef, useState } from "react";
import { FileText, Image as ImageIcon, Paperclip, Trash2, UploadCloud } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import type { AssessmentAttachmentView } from "@/lib/assessments/attachment-data";
import { createClient } from "@/lib/supabase/client";

const BUCKET = "assessment-files";
const MAX_BYTES = 20 * 1024 * 1024;
const ACCEPTED = new Set(["application/pdf", "image/jpeg", "image/png", "image/webp"]);

function sizeLabel(bytes: number) {
  return bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function AssessmentAttachmentsPanel({
  assessmentId,
  initialFiles,
  locked,
  onFilesChange,
}: {
  assessmentId: string;
  initialFiles: AssessmentAttachmentView[];
  locked: boolean;
  onFilesChange?: (files: AssessmentAttachmentView[]) => void;
}) {
  const [files, setFiles] = useState(initialFiles);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: "error" | "success"; text: string } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function upload(file: File | undefined) {
    if (!file || busy) return;
    setBusy(true);
    setMessage(null);
    if (!ACCEPTED.has(file.type) || file.size < 1 || file.size > MAX_BYTES) {
      setMessage({ tone: "error", text: "Choose a PDF, JPG, PNG or WebP file up to 20 MB." });
      if (inputRef.current) inputRef.current.value = "";
      setBusy(false);
      return;
    }
    try {
      const supabase = createClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) throw new Error("Please sign in again before uploading files.");
      const safeName = file.name.normalize("NFKD").replace(/[^a-zA-Z0-9._-]+/g, "_").slice(-120) || "attachment";
      const path = `prompts/${assessmentId}/${crypto.randomUUID()}-${safeName}`;
      const { error: uploadError } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type, upsert: false });
      if (uploadError) throw new Error(uploadError.message || "The file could not be uploaded.");
      const { data, error: insertError } = await supabase.from("assessment_attachments").insert({
        assessment_id: assessmentId, uploaded_by: user.id, storage_path: path,
        file_name: file.name.slice(0, 255), mime_type: file.type, size_bytes: file.size,
      }).select("id").single();
      if (insertError || !data) {
        await supabase.storage.from(BUCKET).remove([path]);
        throw new Error(insertError?.message || "The uploaded file could not be linked to this assessment.");
      }
      const { data: signed, error: signedError } = await supabase.storage.from(BUCKET).createSignedUrl(path, 60 * 60);
      if (signedError || !signed?.signedUrl) throw new Error("File saved, but its preview link could not be created. Refresh the page.");
      const nextFiles = [...files, { id: data.id, fileName: file.name, mimeType: file.type, sizeBytes: file.size, url: signed.signedUrl }];
      setFiles(nextFiles);
      onFilesChange?.(nextFiles);
      setMessage({ tone: "success", text: `${file.name} attached to this assessment.` });
    } catch (error) {
      setMessage({ tone: "error", text: error instanceof Error ? error.message : "The file could not be uploaded." });
    } finally {
      if (inputRef.current) inputRef.current.value = "";
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (busy || !window.confirm("Remove this file from the assessment?")) return;
    setBusy(true);
    setMessage(null);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.from("assessment_attachments").select("storage_path").eq("id", id).maybeSingle();
      if (error || !data) throw new Error("File not found or access denied.");
      const { error: storageError } = await supabase.storage.from(BUCKET).remove([data.storage_path]);
      if (storageError) throw new Error("The file could not be removed from storage.");
      const { error: deleteError } = await supabase.from("assessment_attachments").delete().eq("id", id);
      if (deleteError) throw new Error("The file was removed from storage but its record could not be cleaned up.");
      const nextFiles = files.filter((f) => f.id !== id);
      setFiles(nextFiles);
      onFilesChange?.(nextFiles);
      setMessage({ tone: "success", text: "Assessment file removed." });
    } catch (error) {
      setMessage({ tone: "error", text: error instanceof Error ? error.message : "The file could not be removed." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="mb-6">
      <CardBody className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-forest-950"><Paperclip className="h-4 w-4" aria-hidden /> Question paper & reference files</h2>
            <p className="mt-1 text-sm text-forest-600">Attach a PDF question paper, scanned page, diagram or image. Students can open these alongside the questions while answering.</p>
          </div>
          {!locked && (
            <>
              <input
                ref={inputRef}
                type="file"
                accept="application/pdf,image/jpeg,image/png,image/webp,.pdf,.jpg,.jpeg,.png,.webp"
                className="sr-only"
                aria-label="Choose an assessment resource file"
                onChange={(e) => void upload(e.target.files?.[0])}
                disabled={busy}
              />
              <Button type="button" variant="secondary" size="sm" disabled={busy} onClick={() => inputRef.current?.click()}>
                <UploadCloud className="h-4 w-4" aria-hidden /> {busy ? "Please wait…" : "Upload file"}
              </Button>
            </>
          )}
        </div>
        {message && <Alert tone={message.tone}>{message.text}</Alert>}
        {files.length ? (
          <ul className="divide-y divide-sage-100 rounded-xl border border-sage-200">
            {files.map((file) => (
              <li key={file.id} className="flex flex-wrap items-center justify-between gap-3 p-3">
                <div className="flex min-w-0 items-center gap-3">
                  {file.mimeType === "application/pdf" ? <FileText className="h-5 w-5 shrink-0 text-brand-700" aria-hidden /> : <ImageIcon className="h-5 w-5 shrink-0 text-brand-700" aria-hidden />}
                  <div className="min-w-0">
                    <a href={file.url} target="_blank" rel="noreferrer" className="block truncate text-sm font-semibold text-brand-800 hover:underline">{file.fileName}</a>
                    <p className="text-xs text-forest-500">{sizeLabel(file.sizeBytes)} · {file.mimeType === "application/pdf" ? "PDF document" : "Image"}</p>
                  </div>
                </div>
                {!locked && <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => void remove(file.id)} aria-label={`Remove ${file.fileName}`}><Trash2 className="h-4 w-4" aria-hidden /> Remove</Button>}
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-xl border border-dashed border-sage-300 bg-sage-50/60 px-4 py-5 text-center text-sm text-forest-600">No files attached yet. You can still write instructions and create questions below.</div>
        )}
        <p className="text-xs text-forest-500">Teacher resources: PDF, JPG, PNG or WebP · maximum 20 MB per file. Students may attach up to five files to each written question.</p>
      </CardBody>
    </Card>
  );
}
