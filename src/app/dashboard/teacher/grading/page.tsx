import type { Metadata } from "next";
import { ClipboardCheck, ShieldAlert } from "lucide-react";

import { Card, CardBody } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { GradingQueue, type GradingItem } from "@/components/grading/grading-queue";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Grade submissions" };
export const dynamic = "force-dynamic";

export default async function TeacherGradingPage() {
  const session = await requireRole("teacher");
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_teacher_grading_queue");
  const rawItems = (Array.isArray(data) ? data : []) as GradingItem[];
  const attemptIds = [...new Set(rawItems.map((item) => item.attempt_id))];
  const filesByAnswer = new Map<string, NonNullable<GradingItem["attachments"]>>();
  if (attemptIds.length > 0) {
    const { data: files } = await supabase.from("attempt_answer_attachments")
      .select("id, attempt_id, question_id, storage_path, file_name, mime_type, size_bytes")
      .in("attempt_id", attemptIds)
      .order("created_at", { ascending: true });
    for (const file of (files ?? []) as Array<{ id: string; attempt_id: string; question_id: string; storage_path: string; file_name: string; mime_type: string; size_bytes: number }>) {
      const { data: signed } = await supabase.storage.from("assessment-files").createSignedUrl(file.storage_path, 60 * 60);
      if (!signed?.signedUrl) continue;
      const key = `${file.attempt_id}:${file.question_id}`;
      filesByAnswer.set(key, [...(filesByAnswer.get(key) ?? []), {
        id: file.id, fileName: file.file_name, mimeType: file.mime_type,
        sizeBytes: file.size_bytes, url: signed.signedUrl,
      }]);
    }
  }
  const items = rawItems.map((item) => ({
    ...item,
    attachments: filesByAnswer.get(`${item.attempt_id}:${item.question_id}`) ?? [],
  }));

  return (
    <>
      <PageHeader eyebrow="Teacher workspace" title="Grade submissions" description="Review written answers, award marks and give students constructive feedback." breadcrumbs={[{ label: "Dashboard", href: "/dashboard/teacher" }, { label: "Grading" }]} />

      {error ? (
        <Card><CardBody>
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-1 h-5 w-5 shrink-0 text-amber-700" aria-hidden />
            <div>
              <h2 className="font-semibold text-forest-900">Grading queue is unavailable</h2>
              <p className="mt-1 text-sm text-forest-600">The grading database function could not be reached. Verify that the Phase F1 and F3 migrations have been applied to the configured Supabase project.</p>
              <p className="mt-2 text-xs text-forest-500">No grades were changed by loading this page.</p>
            </div>
          </div>
        </CardBody></Card>
      ) : items.length === 0 ? (
        <EmptyState icon={ClipboardCheck} title="No answers awaiting review" description="When students submit assessments containing written questions, those answers will appear here." />
      ) : (
        <>
          <p className="mb-4 text-sm text-forest-600">{items.length} written answer{items.length === 1 ? "" : "s"} available for review.</p>
          <GradingQueue items={items} />
        </>
      )}
    </>
  );
}
