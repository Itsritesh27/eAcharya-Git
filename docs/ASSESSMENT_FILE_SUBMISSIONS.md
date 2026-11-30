# Mixed-format assessments and handwritten submissions

## What teachers can create

The existing assessment editor now supports one mixed assessment containing the existing question types:

- Multiple choice (single correct option)
- Multiple select (one or more correct options)
- True / False
- Short answer
- Long answer (teacher reviewed)

Teachers can also attach PDF question papers, scanned pages, diagrams or images to the assessment. These appear to students in the assessment details and the in-attempt question paper. The teacher's Student Preview also lists the attached files.

For a PDF-only / handwritten assignment, create a Long answer question with an instruction such as "Answer the questions in the attached PDF and upload your scanned answer sheets here." Attach the question-paper PDF/image. The student can type a response, upload scanned handwritten pages, or do both. At least one question is still required by the existing assessment publishing rules, so use one Long answer item for a document-led assignment.

## Student response workflow

For each Short answer or Long answer question, students can:

1. Type their response in the existing answer field (autosaved).
2. Upload up to five PDF/JPG/PNG/WebP files per written question, 20 MB each. The five-file limit is enforced by both the interface and a database trigger.
3. Remove an uploaded file while the attempt remains open.
4. Review the answer and attached files before submitting.

Files are private. Students can access their own attempt files. Teachers can access uploaded files after the attempt is submitted and the answer appears in the existing grading queue. The teacher can open each PDF/image from the grading item and grade the written answer using the existing marks and feedback controls.

## Database migration

Apply `supabase/migrations/20261201000003_assessment_prompt_and_submission_files.sql` to the intended Supabase project before deploying the application changes.

The migration is additive. It creates:

- A private Storage bucket named `assessment-files` (20 MB per file; PDF/JPEG/PNG/WebP only).
- `public.assessment_attachments` for teacher-provided assessment resources.
- `public.attempt_answer_attachments` for student-written-work files.
- One boolean-only SECURITY DEFINER helper used to validate student file uploads without granting students direct access to protected question rows.
- RLS policies for teacher draft resources, enrolled-student prompt access, own in-progress answer uploads, and teacher/admin grading access after submission.

It does not drop or alter existing assessment, question, answer, attempt, grading, profile, course, enrolment, or submission records. No existing assessment data is rewritten. The new metadata rows are created only when users upload new files.

Recommended deployment order:

1. Back up the Supabase project.
2. Apply this migration in a staging Supabase project first.
3. Verify a teacher can attach a PDF/image to a draft assessment.
4. Verify an enrolled student can view it and upload answer files to a Short/Long answer question.
5. Submit the attempt and verify the teacher can open the files in Grade submissions.
6. Apply the same migration to production, then deploy the app.

## Notes

- Existing typed answers, automatic save, objective question grading and manual written-answer grading remain in place.
- The existing assessment builder stores questions within each assessment. This implementation reuses that secure question model; it does not create a separate cross-assessment reusable question library. A shared reusable bank can be added as a later feature without changing existing questions.
- For privacy, teacher grading file access follows the existing assessment course-owner rule. Do not loosen it unless a separate teacher-assignment permission model is designed and tested.
- Supabase Storage upload uses the authenticated browser client and private bucket RLS. Question text/answer keys continue to use the existing server-authorized assessment flow.
- File links are signed for one hour. Refresh the page if a previously opened link expires.
