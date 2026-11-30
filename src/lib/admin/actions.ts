"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

const courseUpdateSchema = z.object({
  courseId: z.string().uuid(),
  status: z.enum(["draft", "published"]),
  teacherId: z.union([z.string().uuid(), z.literal("")]),
});

/** Assigns the course lead and controls publication. RLS still requires admin. */
export async function updateAdminCourseAction(formData: FormData): Promise<void> {
  await requireRole("admin");
  const parsed = courseUpdateSchema.safeParse({
    courseId: formData.get("courseId"),
    status: formData.get("status"),
    teacherId: formData.get("teacherId"),
  });
  if (!parsed.success) redirect("/dashboard/admin/courses?error=invalid");

  const supabase = await createClient();
  const leadId = parsed.data.teacherId || null;
  if (leadId) {
    const { data: teacher, error: teacherError } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", leadId)
      .eq("role", "teacher")
      .maybeSingle();
    if (teacherError || !teacher) redirect("/dashboard/admin/courses?error=teacher");
  }

  const { data, error } = await supabase
    .from("courses")
    .update({ status: parsed.data.status, created_by: leadId })
    .eq("id", parsed.data.courseId)
    .select("id")
    .maybeSingle();
  if (error || !data) redirect("/dashboard/admin/courses?error=save");

  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/admin/courses");
  revalidatePath("/dashboard/teacher");
  revalidatePath("/dashboard/teacher/courses");
  redirect("/dashboard/admin/courses?updated=1");
}
