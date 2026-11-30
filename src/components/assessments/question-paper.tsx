"use client";

import Link from "next/link";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Cloud, CloudOff, LoaderCircle, RefreshCw, Clock3, ChevronLeft, ChevronRight, FileText, Image as ImageIcon, Paperclip, UploadCloud, Trash2 } from "lucide-react";
import { AnswerAutosaver, bindOnlineEvents, type AutosaveSnapshot } from "@/lib/assessments/autosave";
import { getAttemptAnswersAction, saveAnswerAction } from "@/lib/assessments/answer-actions";
import { submitAttemptAction } from "@/lib/assessments/attempt-actions";
import { Card, CardBody } from "@/components/ui/card";
import { answerInstruction, marksLabel, optionLabel } from "@/lib/assessments/paper-view";
import type { StudentQuestion } from "@/lib/assessments/paper";
import type { AnswerPayload } from "@/lib/assessments/answers";
import { createClient } from "@/lib/supabase/client";
import type { AssessmentAttachmentView, AttemptAnswerAttachmentView } from "@/lib/assessments/attachment-data";

const ASSESSMENT_FILE_BUCKET = "assessment-files";
const MAX_ANSWER_FILE_BYTES = 20 * 1024 * 1024;
const ANSWER_FILE_TYPES = new Set(["application/pdf", "image/jpeg", "image/png", "image/webp"]);

/**
 * Phase E3: restores the server-confirmed answer snapshot and connects every input to the existing
 * revision-aware autosave engine. Question content and answer records use server actions; PDF/image uploads
 * use the private Storage bucket with RLS and a server-validated upload authorization function.
 */
export function QuestionPaper({ questions, attemptId, secondsRemaining, promptAttachments = [], initialAnswerAttachments = [] }: {
  questions: StudentQuestion[];
  attemptId: string;
  secondsRemaining: number | null;
  promptAttachments?: AssessmentAttachmentView[];
  initialAnswerAttachments?: AttemptAnswerAttachmentView[];
}) {
  const questionRefs = useRef<Array<HTMLLIElement | null>>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [showReview, setShowReview] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(secondsRemaining === null ? null : Math.max(0, secondsRemaining));
  const saverRef = useRef<AnswerAutosaver | null>(null);
  const [snapshot, setSnapshot] = useState<AutosaveSnapshot>({ closed: false, closedReason: null, unsaved: 0, questions: {} });
  const [ready, setReady] = useState(false);
  const [restoreError, setRestoreError] = useState<string | null>(null);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const confirmRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (confirmSubmit) {
      confirmRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      confirmRef.current?.focus({ preventScroll: true });
    }
  }, [confirmSubmit]);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [finalStatus, setFinalStatus] = useState<"submitted" | "expired" | null>(null);
  const [answerFiles, setAnswerFiles] = useState<Record<string, AttemptAnswerAttachmentView[]>>(() => {
    const grouped: Record<string, AttemptAnswerAttachmentView[]> = {};
    for (const file of initialAnswerAttachments) grouped[file.questionId] = [...(grouped[file.questionId] ?? []), file];
    return grouped;
  });
  const [uploadingQuestion, setUploadingQuestion] = useState<string | null>(null);
  const [fileErrors, setFileErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (secondsRemaining === null) return;
    setSecondsLeft(Math.max(0, secondsRemaining));
    const timer = window.setInterval(() => {
      setSecondsLeft((current) => current === null ? null : Math.max(0, current - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [secondsRemaining]);

  useEffect(() => {
    let active = true;
    const saver = new AnswerAutosaver({
      save: async (req) => {
        const result = await saveAnswerAction({ attemptId, questionId: req.questionId, answer: req.answer, revision: req.revision });
        return result.ok
          ? { ok: true as const, saved: result.saved }
          : { ok: false as const, kind: result.kind, error: result.error };
      },
    });
    saverRef.current = saver;
    const unsubscribe = saver.subscribe(() => {
      if (active) setSnapshot(saver.snapshot());
    });
    const unbindOnline = bindOnlineEvents(saver, window);

    void (async () => {
      try {
        const result = await getAttemptAnswersAction({ attemptId });
        if (!active) return;
        if (!result.ok) {
          setRestoreError(result.error);
          return;
        }
        if (result.snapshot.attemptId !== attemptId) {
          setRestoreError("We could not verify the saved answers. Please reload the assessment.");
          return;
        }
        saver.hydrate(result.snapshot.answers);
        setSnapshot(saver.snapshot());
        setReady(true);
      } catch {
        if (active) setRestoreError("We could not load your saved answers. Please try again.");
      }
    })();

    return () => {
      active = false;
      unsubscribe();
      unbindOnline();
      saver.dispose();
      if (saverRef.current === saver) saverRef.current = null;
    };
  }, [attemptId]);

  useEffect(() => {
    if (showReview) return;
    const target = questionRefs.current[currentQuestion];
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [currentQuestion, showReview]);

  function setAnswer(questionId: string, answer: AnswerPayload | null, immediate = false) {
    saverRef.current?.setAnswer(questionId, answer, { immediate });
  }

  function retrySaving() {
    saverRef.current?.retryNow();
  }

  async function uploadAnswerFile(questionId: string, file: File | undefined) {
    if (!file || uploadingQuestion || finalStatus || snapshot.closed) return;
    setUploadingQuestion(questionId);
    setFileErrors((old) => ({ ...old, [questionId]: "" }));
    try {
      if (!ANSWER_FILE_TYPES.has(file.type) || file.size < 1 || file.size > MAX_ANSWER_FILE_BYTES) {
        throw new Error("Choose a PDF, JPG, PNG or WebP file up to 20 MB.");
      }
      const supabase = createClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) throw new Error("Please sign in again before uploading your answer.");
      const { data: allowed, error: permissionError } = await supabase.rpc("can_upload_assessment_answer_file", { p_attempt: attemptId, p_question: questionId });
      if (permissionError || allowed !== true) throw new Error("This written question is no longer accepting file uploads.");
      const { count, error: countError } = await supabase.from("attempt_answer_attachments")
        .select("id", { count: "exact", head: true }).eq("attempt_id", attemptId).eq("question_id", questionId);
      if (countError || (count ?? 0) >= 5) throw new Error("You can attach up to five files to each written question.");
      const safeName = file.name.normalize("NFKD").replace(/[^a-zA-Z0-9._-]+/g, "_").slice(-120) || "attachment";
      const path = `answers/${attemptId}/${questionId}/${crypto.randomUUID()}-${safeName}`;
      const { error: uploadError } = await supabase.storage.from(ASSESSMENT_FILE_BUCKET).upload(path, file, { contentType: file.type, upsert: false });
      if (uploadError) throw new Error(uploadError.message || "The file could not be uploaded.");
      const { data, error: insertError } = await supabase.from("attempt_answer_attachments").insert({
        attempt_id: attemptId, question_id: questionId, uploaded_by: user.id, storage_path: path,
        file_name: file.name.slice(0, 255), mime_type: file.type, size_bytes: file.size,
      }).select("id").single();
      if (insertError || !data) {
        await supabase.storage.from(ASSESSMENT_FILE_BUCKET).remove([path]);
        throw new Error(insertError?.message || "The file could not be linked to your answer.");
      }
      const { data: signed, error: signedError } = await supabase.storage.from(ASSESSMENT_FILE_BUCKET).createSignedUrl(path, 60 * 60);
      if (signedError || !signed?.signedUrl) throw new Error("File saved, but its preview link could not be created. Refresh the page.");
      setAnswerFiles((old) => ({ ...old, [questionId]: [...(old[questionId] ?? []), { id: data.id, questionId, fileName: file.name, mimeType: file.type, sizeBytes: file.size, url: signed.signedUrl }] }));
    } catch (error) {
      setFileErrors((old) => ({ ...old, [questionId]: error instanceof Error ? error.message : "The file could not be uploaded." }));
    } finally {
      setUploadingQuestion(null);
    }
  }

  async function removeAnswerFile(questionId: string, fileId: string) {
    if (uploadingQuestion || finalStatus || snapshot.closed) return;
    setUploadingQuestion(questionId);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.from("attempt_answer_attachments").select("storage_path")
        .eq("id", fileId).eq("uploaded_by", (await supabase.auth.getUser()).data.user?.id ?? "").maybeSingle();
      if (error || !data) throw new Error("File not found or access denied.");
      const { error: storageError } = await supabase.storage.from(ASSESSMENT_FILE_BUCKET).remove([data.storage_path]);
      if (storageError) throw new Error("The file could not be removed from storage.");
      const { error: deleteError } = await supabase.from("attempt_answer_attachments").delete().eq("id", fileId);
      if (deleteError) throw new Error("The file object was removed but its record could not be cleaned up.");
      setAnswerFiles((old) => ({ ...old, [questionId]: (old[questionId] ?? []).filter((file) => file.id !== fileId) }));
    } catch (error) {
      setFileErrors((old) => ({ ...old, [questionId]: error instanceof Error ? error.message : "The file could not be removed." }));
    } finally {
      setUploadingQuestion(null);
    }
  }

  async function confirmAndSubmit() {
    if (submitting || finalStatus) return;
    if (uploadingQuestion) {
      setSubmitError("Please wait for your file upload to finish before submitting.");
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      // Never submit while a typed answer is still waiting in the autosave queue.
      const flushed = await saverRef.current?.flush();
      if (!flushed || !flushed.ok || flushed.closed) {
        setSubmitError("Some answers are not confirmed as saved. Retry saving and wait for ‘All answers saved’ before submitting.");
        return;
      }

      // The database checks ownership and the official deadline and makes submission idempotent.
      const result = await submitAttemptAction({ attemptId });
      if (!result.ok) {
        setSubmitError(result.error);
        return;
      }
      if (result.attempt.status === "submitted") {
        saverRef.current?.dispose();
        setFinalStatus("submitted");
        setConfirmSubmit(false);
        return;
      }
      if (result.attempt.status === "expired") {
        saverRef.current?.dispose();
        setFinalStatus("expired");
        setConfirmSubmit(false);
        return;
      }
      setSubmitError("The server has not confirmed submission yet. Please check your connection and try again.");
    } catch {
      setSubmitError("We could not confirm submission. Check your connection, then retry. Do not assume the assessment was submitted.");
    } finally {
      setSubmitting(false);
    }
  }

  const statuses = Object.values(snapshot.questions);
  const answeredCount = questions.filter((q) => {
    const answer = snapshot.questions[q.id]?.answer ?? null;
    const textOrChoiceAnswered = answer !== null && ("text" in answer ? answer.text.trim().length > 0 : "optionIds" in answer ? answer.optionIds.length > 0 : true);
    return textOrChoiceAnswered || (answerFiles[q.id]?.length ?? 0) > 0;
  }).length;
  const timeExpired = secondsLeft !== null && secondsLeft <= 0;
  const formatTime = (total: number) => `${Math.floor(total / 3600).toString().padStart(2, "0")}:${Math.floor((total % 3600) / 60).toString().padStart(2, "0")}:${(total % 60).toString().padStart(2, "0")}`;
  function goToQuestion(index: number) {
    const bounded = Math.max(0, Math.min(questions.length - 1, index));
    setCurrentQuestion(bounded);
    questionRefs.current[bounded]?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  const savingCount = statuses.filter((s) => s.state === "saving" || s.state === "pending" || s.state === "retrying").length;
  const failedCount = statuses.filter((s) => s.state === "failed").length;
  const rejectedCount = statuses.filter((s) => s.state === "rejected").length;

  function statusLabel() {
    if (!ready) return "Loading saved answers…";
    if (snapshot.closed) return snapshot.closedReason ?? "This attempt is no longer accepting answers.";
    if (failedCount) return `${failedCount} answer${failedCount === 1 ? " needs" : "s need"} retrying`;
    if (rejectedCount) return `${rejectedCount} answer${rejectedCount === 1 ? " was" : "s were"} rejected. Please edit ${rejectedCount === 1 ? "it" : "them"}.`;
    if (snapshot.unsaved > 0 || savingCount > 0) return "Saving your answers…";
    return "All answers saved";
  }

  if (finalStatus === "submitted") {
    return (
      <section aria-labelledby="submission-complete" className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50 p-5 sm:p-6">
        <div className="flex items-center gap-3"><CheckCircle2 className="h-7 w-7 text-emerald-700" aria-hidden /><h3 id="submission-complete" className="text-xl font-extrabold text-emerald-950">Assessment submitted</h3></div>
        <p className="text-sm text-emerald-950">The server confirmed that your assessment has been submitted. You can safely leave this page.</p>
        <Link href="/dashboard/student/results" className="inline-flex items-center rounded-xl bg-emerald-800 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-900">View my results</Link>
      </section>
    );
  }

  if (finalStatus === "expired") {
    return (
      <section aria-labelledby="submission-expired" className="space-y-3 rounded-xl border border-amber-300 bg-amber-50 p-5 sm:p-6">
        <div className="flex items-center gap-3"><AlertCircle className="h-7 w-7 text-amber-800" aria-hidden /><h3 id="submission-expired" className="text-xl font-extrabold text-amber-950">Assessment time expired</h3></div>
        <p className="text-sm text-amber-950">The server reports that this attempt expired before submission could be completed. Your saved answers remain governed by the assessment system.</p>
      </section>
    );
  }

  return (
    <>
      <div className="sticky top-16 z-10 -mx-1 space-y-2 bg-sand-50/95 px-1 py-2 backdrop-blur">
      <div role="status" aria-live="polite" className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3 py-2 text-sm sm:px-4 sm:py-3 ${!ready || snapshot.closed || snapshot.unsaved > 0 || failedCount || rejectedCount ? "border-amber-300 bg-amber-50 text-amber-950" : "border-emerald-200 bg-emerald-50 text-emerald-950"}`}>
        <span className="flex items-center gap-2">
          {!ready ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden /> : failedCount || rejectedCount || snapshot.closed ? <AlertCircle className="h-4 w-4" aria-hidden /> : snapshot.unsaved > 0 || savingCount > 0 ? <Cloud className="h-4 w-4" aria-hidden /> : <CheckCircle2 className="h-4 w-4" aria-hidden />}
          {statusLabel()}
        </span>
        {failedCount > 0 && <button type="button" onClick={retrySaving} className="inline-flex items-center gap-1 font-semibold underline"><RefreshCw className="h-3.5 w-3.5" aria-hidden /> Retry saving</button>}
      </div>
      <div className="grid grid-cols-[1fr_auto] items-center gap-3 rounded-xl border border-sage-200 bg-white p-3 sm:p-4">
        <div>
          <p className="text-sm font-semibold">Progress: {answeredCount} of {questions.length} answered</p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-sage-100" role="progressbar" aria-label="Questions answered" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={answeredCount}>
            <div className="h-full rounded-full bg-emerald-600 transition-all" style={{ width: `${questions.length ? (answeredCount / questions.length) * 100 : 0}%` }} />
          </div>
        </div>
        {secondsLeft !== null && <div role="timer" aria-live="off" className={`flex items-center gap-2 rounded-lg px-3 py-2 font-mono text-lg font-bold ${secondsLeft <= 60 ? "bg-red-100 text-red-800" : "bg-sage-50 text-forest-800"}`}><Clock3 className="h-5 w-5" aria-hidden />{formatTime(secondsLeft)}</div>}
      </div>
      </div>
      {restoreError && <div role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900"><CloudOff className="mr-2 inline h-4 w-4" aria-hidden />{restoreError} Refresh the page to try again.</div>}
      {timeExpired && <div role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">Your countdown has reached zero. The server controls the official deadline, so your attempt may no longer accept answers. Please do not refresh until the status above confirms saved answers.</div>}
      {promptAttachments.length > 0 && (
        <section className="rounded-xl border border-brand-200 bg-brand-50/60 p-4" aria-label="Teacher provided files">
          <h3 className="flex items-center gap-2 text-sm font-bold text-forest-900"><Paperclip className="h-4 w-4" aria-hidden /> Files provided by your teacher</h3>
          <ul className="mt-2 flex flex-wrap gap-2">
            {promptAttachments.map((file) => <li key={file.id}><a href={file.url} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-brand-200 bg-white px-3 py-2 text-sm font-semibold text-brand-800 hover:bg-brand-50">{file.mimeType === "application/pdf" ? <FileText className="h-4 w-4" aria-hidden /> : <ImageIcon className="h-4 w-4" aria-hidden />}{file.fileName}</a></li>)}
          </ul>
        </section>
      )}
      {showReview ? (
        <section aria-labelledby="review-heading" className="space-y-4 rounded-xl border border-sage-200 bg-white p-4 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 id="review-heading" className="text-xl font-extrabold">Review your answers</h3>
              <p className="mt-1 text-sm text-forest-600">Check each question before you finish. You can return to any question and change your answer.</p>
            </div>
            <div className="rounded-lg bg-sage-50 px-3 py-2 text-sm font-semibold">{answeredCount} of {questions.length} answered</div>
          </div>
          <div className="grid gap-3 sm:grid-cols-3" aria-label="Answer summary">
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3"><p className="text-xs font-semibold text-emerald-900">Answered</p><p className="text-2xl font-extrabold text-emerald-900">{answeredCount}</p></div>
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3"><p className="text-xs font-semibold text-amber-900">Unanswered</p><p className="text-2xl font-extrabold text-amber-900">{questions.length - answeredCount}</p></div>
            <div className="rounded-lg border border-sage-200 bg-sage-50 p-3"><p className="text-xs font-semibold text-forest-800">Total questions</p><p className="text-2xl font-extrabold text-forest-900">{questions.length}</p></div>
          </div>
          {(snapshot.unsaved > 0 || savingCount > 0 || failedCount > 0 || rejectedCount > 0) && (
            <div role="alert" className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-950">
              Some answers may not be saved yet. Wait for “All answers saved” before finishing the assessment.
            </div>
          )}
          <ol className="divide-y divide-sage-200 rounded-lg border border-sage-200" aria-label="Answer review list">
            {questions.map((q, i) => {
              const answer = snapshot.questions[q.id]?.answer ?? null;
              const answered = (answer !== null && ("text" in answer ? answer.text.trim().length > 0 : "optionIds" in answer ? answer.optionIds.length > 0 : true)) || (answerFiles[q.id]?.length ?? 0) > 0;
              return (
                <li key={q.id} className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-forest-500">Question {i + 1}</p>
                    <p className="mt-1 line-clamp-2 whitespace-pre-line text-sm font-medium text-forest-900">{q.text}</p>
                    <p className={`mt-1 text-xs font-semibold ${answered ? "text-emerald-800" : "text-amber-800"}`}>{answered ? "Answered" : "Not answered"}</p>
                  </div>
                  <button type="button" onClick={() => { setCurrentQuestion(i); setShowReview(false); }} className="shrink-0 rounded-lg border border-sage-300 px-3 py-2 text-sm font-semibold hover:bg-sage-50 focus:outline-none focus:ring-2 focus:ring-brand-500">{answered ? "Review answer" : "Answer question"}</button>
                </li>
              );
            })}
          </ol>
          {submitError && <div role="alert" className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-950">{submitError}</div>}
          {confirmSubmit ? (
            <div ref={confirmRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="confirm-submit-heading" className="scroll-mt-48 space-y-3 rounded-xl border border-amber-300 bg-amber-50 p-4 outline-none">
              <h4 id="confirm-submit-heading" className="font-extrabold text-amber-950">Submit this assessment?</h4>
              <p className="text-sm text-amber-950">You have answered {answeredCount} of {questions.length} questions. Submission is final; you will not be able to change your answers afterwards.</p>
              <p className="text-sm text-amber-950">We will first make sure every pending answer has been saved. The server will then verify your attempt and deadline.</p>
              <div className="flex flex-wrap justify-end gap-3">
                <button type="button" disabled={submitting} onClick={() => setConfirmSubmit(false)} className="min-h-11 rounded-lg border border-amber-400 px-4 py-2 text-sm font-semibold disabled:opacity-50">Go back</button>
                <button type="button" disabled={submitting || Boolean(uploadingQuestion) || !ready || Boolean(restoreError) || snapshot.closed || timeExpired} onClick={confirmAndSubmit} className="inline-flex items-center gap-2 rounded-lg bg-red-700 px-4 py-2 text-sm font-bold text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50">{submitting ? "Saving and submitting…" : "Confirm final submission"}</button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap justify-end gap-3">
              <button type="button" onClick={() => { setShowReview(false); goToQuestion(0); }} className="rounded-lg border border-sage-300 px-4 py-2 text-sm font-semibold hover:bg-sage-50">Back to questions</button>
              <button type="button" disabled={!ready || Boolean(uploadingQuestion) || Boolean(restoreError) || snapshot.closed || timeExpired || submitting} onClick={() => { setSubmitError(null); setConfirmSubmit(true); }} className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-bold text-white hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-50">Submit assessment</button>
            </div>
          )}
        </section>
      ) : (
      <>
      <nav aria-label="Question navigation" className="rounded-xl border border-sage-200 bg-white p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-bold">Questions</p><p className="text-xs text-forest-600">Answered {answeredCount}/{questions.length}</p></div>
        <div className="flex flex-wrap gap-2">
          {questions.map((q, i) => {
            const answer = snapshot.questions[q.id]?.answer ?? null;
            const answered = (answer !== null && ("text" in answer ? answer.text.trim().length > 0 : "optionIds" in answer ? answer.optionIds.length > 0 : true)) || (answerFiles[q.id]?.length ?? 0) > 0;
            return <button key={q.id} type="button" onClick={() => goToQuestion(i)} aria-current={currentQuestion === i ? "step" : undefined} aria-label={`Question ${i + 1}${answered ? ", answered" : ", unanswered"}`} className={`h-11 min-w-11 rounded-lg border px-3 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-brand-500 ${currentQuestion === i ? "border-brand-700 bg-brand-700 text-white" : answered ? "border-emerald-300 bg-emerald-50 text-emerald-900" : "border-sage-300 bg-white text-forest-800"}`}>{i + 1}</button>;
          })}
        </div>
        <div className="mt-4 flex items-center justify-between gap-3">
          <button type="button" disabled={currentQuestion <= 0} onClick={() => goToQuestion(currentQuestion - 1)} className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-sage-300 px-3 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40"><ChevronLeft className="h-4 w-4" aria-hidden />Previous</button>
          <span className="text-xs text-forest-600">Question {questions.length ? currentQuestion + 1 : 0} of {questions.length}</span>
          <button type="button" disabled={currentQuestion >= questions.length - 1} onClick={() => goToQuestion(currentQuestion + 1)} className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-sage-300 px-3 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40">Next<ChevronRight className="h-4 w-4" aria-hidden /></button>
        </div>
      </nav>
      <p className="text-xs text-forest-600">Answers are saved automatically. Keep this page open until the status says “All answers saved”. If your connection drops, saving will retry when you are online.</p>
      <fieldset disabled={!ready || Boolean(restoreError) || snapshot.closed || timeExpired} className="min-w-0 space-y-4 disabled:opacity-70">
      <ol className="space-y-4" aria-label="Questions">
        {questions.map((q, i) => {
          const answer = snapshot.questions[q.id]?.answer ?? null;
          return (
            <li key={q.id} ref={(node) => { questionRefs.current[i] = node; }} className="scroll-mt-48">
              <Card>
                <CardBody className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <p id={`question-${q.id}`} className="whitespace-pre-line font-medium">
                      <span className="mr-2 text-forest-500">{i + 1}.</span>
                      {q.text}
                    </p>
                    <span className="shrink-0 text-xs font-semibold text-forest-600">{marksLabel(q.marks)}</span>
                  </div>

                  {q.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={q.imageUrl} alt="Picture for this question" referrerPolicy="no-referrer" loading="lazy" className="max-h-72 max-w-full rounded-xl border border-sage-200 object-contain" />
                  )}

                  <p className="text-xs text-forest-600">{answerInstruction(q)}</p>

                  {q.type === "single_choice" && (
                    <fieldset className="space-y-2" aria-labelledby={`question-${q.id}`}>
                      <legend className="sr-only">Choose one answer</legend>
                      {q.options.map((o, j) => (
                        <label key={o.id} className="flex cursor-pointer items-start gap-3 rounded-xl border border-sage-200 px-3 py-3 text-sm transition hover:bg-sage-50 has-[:checked]:border-brand-500 has-[:checked]:bg-brand-50">
                          <input type="radio" name={`answer-${q.id}`} value={o.id} checked={answer !== null && "optionId" in answer && answer.optionId === o.id} onChange={() => setAnswer(q.id, { optionId: o.id }, true)} className="mt-0.5 h-5 w-5 shrink-0 accent-emerald-700" />
                          <span className="font-semibold text-forest-500">{optionLabel(j)}.</span>
                          <span className="whitespace-pre-line">{o.text}</span>
                        </label>
                      ))}
                      <button type="button" className="inline-flex min-h-11 items-center px-1 text-sm font-medium text-forest-600 underline" onClick={() => setAnswer(q.id, null)}>Clear answer</button>
                    </fieldset>
                  )}

                  {q.type === "multiple_select" && (
                    <fieldset className="space-y-2" aria-labelledby={`question-${q.id}`}>
                      <legend className="sr-only">Choose all answers that apply</legend>
                      {q.options.map((o, j) => {
                        const selected = answer !== null && "optionIds" in answer && answer.optionIds.includes(o.id);
                        return (
                          <label key={o.id} className="flex cursor-pointer items-start gap-3 rounded-xl border border-sage-200 px-3 py-3 text-sm transition hover:bg-sage-50 has-[:checked]:border-brand-500 has-[:checked]:bg-brand-50">
                            <input type="checkbox" checked={selected} onChange={(event) => {
                              const current = answer !== null && "optionIds" in answer ? answer.optionIds : [];
                              const next = event.target.checked ? [...current, o.id] : current.filter((id) => id !== o.id);
                              setAnswer(q.id, next.length ? { optionIds: next } : null, true);
                            }} className="mt-0.5 h-5 w-5 shrink-0 accent-emerald-700" />
                            <span className="font-semibold text-forest-500">{optionLabel(j)}.</span>
                            <span className="whitespace-pre-line">{o.text}</span>
                          </label>
                        );
                      })}
                      <button type="button" className="inline-flex min-h-11 items-center px-1 text-sm font-medium text-forest-600 underline" onClick={() => setAnswer(q.id, null)}>Clear answer</button>
                    </fieldset>
                  )}

                  {q.type === "true_false" && (
                    <fieldset className="flex flex-wrap gap-3" aria-labelledby={`question-${q.id}`}>
                      <legend className="sr-only">Choose true or false</legend>
                      {[{ label: "True", value: true }, { label: "False", value: false }].map((choice) => (
                        <label key={choice.label} className="flex min-w-28 cursor-pointer items-center gap-2 rounded-xl border border-sage-200 px-4 py-3 text-sm has-[:checked]:border-brand-500 has-[:checked]:bg-brand-50">
                          <input type="radio" name={`answer-${q.id}`} checked={answer !== null && "value" in answer && answer.value === choice.value} onChange={() => setAnswer(q.id, { value: choice.value }, true)} className="h-5 w-5 accent-emerald-700" />
                          {choice.label}
                        </label>
                      ))}
                      <button type="button" className="inline-flex min-h-11 items-center px-1 text-sm font-medium text-forest-600 underline" onClick={() => setAnswer(q.id, null)}>Clear answer</button>
                    </fieldset>
                  )}

                  {q.type === "short_answer" && (
                    <div className="space-y-2">
                      <label htmlFor={`answer-${q.id}`} className="text-sm font-semibold">Your answer</label>
                      <input id={`answer-${q.id}`} type="text" maxLength={500} value={answer !== null && "text" in answer ? answer.text : ""} onChange={(event) => setAnswer(q.id, event.target.value ? { text: event.target.value } : null)} placeholder="Type your answer here" className="w-full rounded-xl border border-sage-300 bg-white px-3 py-3 text-sm text-forest-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200" />
                      <p className="text-right text-xs text-forest-500">{answer !== null && "text" in answer ? answer.text.length : 0}/500</p>
                      <AnswerFileControls questionId={q.id} files={answerFiles[q.id] ?? []} busy={uploadingQuestion === q.id} error={fileErrors[q.id]} disabled={!ready || Boolean(restoreError) || snapshot.closed || timeExpired || Boolean(uploadingQuestion) || Boolean(finalStatus)} onUpload={(file) => void uploadAnswerFile(q.id, file)} onRemove={(fileId) => void removeAnswerFile(q.id, fileId)} />
                    </div>
                  )}

                  {q.type === "descriptive" && (
                    <div className="space-y-2">
                      <label htmlFor={`answer-${q.id}`} className="text-sm font-semibold">Your answer</label>
                      <textarea id={`answer-${q.id}`} rows={5} maxLength={10000} value={answer !== null && "text" in answer ? answer.text : ""} onChange={(event) => setAnswer(q.id, event.target.value ? { text: event.target.value } : null)} placeholder="Write your answer in detail" className="w-full resize-y rounded-xl border border-sage-300 bg-white px-3 py-3 text-sm text-forest-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200" />
                      <p className="text-right text-xs text-forest-500">{answer !== null && "text" in answer ? answer.text.length : 0}/10,000</p>
                      <AnswerFileControls questionId={q.id} files={answerFiles[q.id] ?? []} busy={uploadingQuestion === q.id} error={fileErrors[q.id]} disabled={!ready || Boolean(restoreError) || snapshot.closed || timeExpired || Boolean(uploadingQuestion) || Boolean(finalStatus)} onUpload={(file) => void uploadAnswerFile(q.id, file)} onRemove={(fileId) => void removeAnswerFile(q.id, fileId)} />
                    </div>
                  )}
                </CardBody>
              </Card>
            </li>
          );
        })}
      </ol>
      </fieldset>
      <div className="flex flex-wrap justify-end gap-3">
        <button type="button" disabled={!ready || Boolean(restoreError)} onClick={() => setShowReview(true)} className="inline-flex items-center gap-2 rounded-lg bg-brand-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-50">Review answers</button>
      </div>
      </>
      )}
    </>
  );
}


function AnswerFileControls({
  questionId,
  files,
  busy,
  error,
  disabled,
  onUpload,
  onRemove,
}: {
  questionId: string;
  files: AttemptAnswerAttachmentView[];
  busy: boolean;
  error?: string;
  disabled: boolean;
  onUpload: (file: File | undefined) => void;
  onRemove: (id: string) => void;
}) {
  return (
    <div className="space-y-2 rounded-xl border border-dashed border-sage-300 bg-sage-50/60 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div><p className="text-sm font-semibold text-forest-900">Attach handwritten work or supporting files</p><p className="text-xs text-forest-600">PDF, JPG, PNG or WebP · up to 20 MB each · maximum five files</p></div>
        <label className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-sage-300 bg-white px-3 py-2 text-sm font-semibold text-forest-800 hover:bg-sage-50 ${disabled || files.length >= 5 ? "pointer-events-none opacity-50" : ""}`}>
          <UploadCloud className="h-4 w-4" aria-hidden /> {busy ? "Uploading…" : "Upload file"}
          <input className="sr-only" type="file" accept="application/pdf,image/jpeg,image/png,image/webp,.pdf,.jpg,.jpeg,.png,.webp" disabled={disabled || busy || files.length >= 5} onChange={(e) => { onUpload(e.target.files?.[0]); e.currentTarget.value = ""; }} aria-label={`Upload written work for question ${questionId}`} />
        </label>
      </div>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      {files.length > 0 && <ul className="space-y-1">{files.map((file) => <li key={file.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-3 py-2"><a href={file.url} target="_blank" rel="noreferrer" className="inline-flex min-w-0 items-center gap-2 break-all text-sm font-medium text-brand-800 hover:underline">{file.mimeType === "application/pdf" ? <FileText className="h-4 w-4 shrink-0" aria-hidden /> : <ImageIcon className="h-4 w-4 shrink-0" aria-hidden />}{file.fileName}</a><button type="button" disabled={disabled || busy} onClick={() => onRemove(file.id)} className="inline-flex min-h-9 items-center gap-1 text-xs font-semibold text-red-700 disabled:opacity-40"><Trash2 className="h-3.5 w-3.5" aria-hidden />Remove</button></li>)}</ul>}
    </div>
  );
}
