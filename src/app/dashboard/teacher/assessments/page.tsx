import type { Metadata } from "next";
import { ClipboardList, Plus } from "lucide-react";

import { AssessmentList } from "@/components/assessments/assessment-list";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { requireRole } from "@/lib/auth/session";
import { listTeacherAssessments } from "@/lib/assessments/data";

export const metadata: Metadata = { title: "Assessments" };
export const dynamic = "force-dynamic";

export default async function TeacherAssessmentsPage() {
  const session = await requireRole("teacher");
  // Throws on failure; error.tsx in this folder shows the retry screen.
  const items = await listTeacherAssessments(session.userId);

  return (
    <>
      <PageHeader eyebrow="Teacher workspace" title="Assessments" description="Create mixed-format assessments with objective questions, written responses and PDF/image question papers." breadcrumbs={[{ label: "Dashboard", href: "/dashboard/teacher" }, { label: "Assessments" }]} action={<ButtonLink href="/dashboard/teacher/assessments/new" className="w-full sm:w-auto"><Plus className="h-4 w-4" aria-hidden /> Create assessment</ButtonLink>} />

      {items.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No assessments yet"
          description="Create your first assessment, add questions, then publish it for enrolled students."
        />
      ) : (
        <AssessmentList items={items} />
      )}
    </>
  );
}
