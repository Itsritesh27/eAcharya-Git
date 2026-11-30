import type { Metadata } from "next";

import { CreateCourseForm } from "@/components/courses/create-course-form";
import { Card, CardBody } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { requireRole } from "@/lib/auth/session";
import { getActiveClasses } from "@/lib/data/curriculum";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Create Course" };
export const dynamic = "force-dynamic";

export default async function CreateCoursePage() {
  const session = await requireRole("teacher");
  const supabase = await createClient();
  const classes = await getActiveClasses();
  const { data } = await supabase.from("subjects").select("id, name").eq("is_active", true).order("name");
  const subjects = (data ?? []) as { id: string; name: string }[];

  return (
    <>
      <PageHeader eyebrow="Teacher workspace" title="Create course" description="New courses start as drafts and must be published before students can enrol." breadcrumbs={[{ label: "Dashboard", href: "/dashboard/teacher" }, { label: "My courses", href: "/dashboard/teacher/courses" }, { label: "Create course" }]} />
      <Card className="max-w-2xl">
        <CardBody>
          <CreateCourseForm
            classes={classes.map((c) => ({ id: c.id, label: `Class ${c.grade}` }))}
            subjects={subjects.map((s) => ({ id: s.id, label: s.name }))}
          />
        </CardBody>
      </Card>
    </>
  );
}
