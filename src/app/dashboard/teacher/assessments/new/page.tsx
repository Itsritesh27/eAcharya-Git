import type { Metadata } from "next";
import { FilePlus2 } from "lucide-react";

import { SettingsForm } from "@/components/assessments/settings-form";
import { Card, CardBody } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { requireRole } from "@/lib/auth/session";
import { getTeacherCourses } from "@/lib/assessments/data";

export const metadata: Metadata = { title: "Create assessment" };
export const dynamic = "force-dynamic";

export default async function NewAssessmentPage() {
  const session = await requireRole("teacher");
  const courses = await getTeacherCourses(session.userId);

  return (
    <>
      <PageHeader eyebrow="Teacher workspace" title="Create assessment" description="Create a mixed-format assessment with MCQs, multiple-select, true/false, short and long answers, plus PDF or image question papers." breadcrumbs={[{ label: "Dashboard", href: "/dashboard/teacher" }, { label: "Assessments", href: "/dashboard/teacher/assessments" }, { label: "Create" }]} />

      {courses.length === 0 ? (
        <EmptyState
          icon={FilePlus2}
          title="You have no courses yet"
          description="Assessments belong to a course you created. Courses assigned to you by an administrator will appear here."
        />
      ) : (
        <Card className="max-w-3xl">
          <CardBody>
            <SettingsForm mode="create" courses={courses} />
          </CardBody>
        </Card>
      )}
    </>
  );
}
