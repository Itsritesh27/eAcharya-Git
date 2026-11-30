import { updateAdminCourseAction } from "@/lib/admin/actions";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";

type CourseRow = {
  id: string;
  title: string;
  status: "draft" | "published";
  created_by: string | null;
  grade: number | null;
  subject: string | null;
};
type TeacherOption = { id: string; full_name: string };

export function CourseManagementTable({ courses, teachers }: { courses: CourseRow[]; teachers: TeacherOption[] }) {
  if (!courses.length) return <Card><CardBody><p className="text-sm text-forest-600">No courses have been created yet.</p></CardBody></Card>;
  return (
    <div className="overflow-x-auto rounded-card border border-sage-200 bg-white shadow-card">
      <table className="w-full min-w-[760px] text-left text-sm">
        <caption className="sr-only">Course publication and lead teacher assignments</caption>
        <thead className="border-b border-sage-200 bg-sage-50 text-xs uppercase tracking-wide text-forest-600">
          <tr><th className="px-4 py-3">Course</th><th className="px-4 py-3">Class / subject</th><th className="px-4 py-3">Lead teacher</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Save</th></tr>
        </thead>
        <tbody className="divide-y divide-sage-100">
          {courses.map((course) => (
            <tr key={course.id}>
              <td className="px-4 py-3"><span className="font-semibold text-forest-950">{course.title}</span></td>
              <td className="px-4 py-3 text-forest-600">{course.grade ? `Class ${course.grade}` : "—"}{course.subject ? ` · ${course.subject}` : ""}</td>
              <td className="px-4 py-3">
                <form id={`course-update-${course.id}`} action={updateAdminCourseAction} className="flex flex-wrap items-center gap-2">
                  <input type="hidden" name="courseId" value={course.id}/>
                  <label className="sr-only" htmlFor={`teacher-${course.id}`}>Lead teacher for {course.title}</label>
                  <select id={`teacher-${course.id}`} name="teacherId" defaultValue={course.created_by ?? ""} className="h-10 min-w-48 rounded-lg border border-sage-300 bg-white px-3 text-sm">
                    <option value="">Unassigned</option>
                    {teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.full_name || "Unnamed teacher"}</option>)}
                  </select>
                </form>
              </td>
              <td className="px-4 py-3">
                <label className="sr-only" htmlFor={`status-${course.id}`}>Status for {course.title}</label>
                <select id={`status-${course.id}`} name="status" form={`course-update-${course.id}`} defaultValue={course.status} className="h-10 rounded-lg border border-sage-300 bg-white px-3 text-sm capitalize">
                  <option value="draft">Draft</option><option value="published">Published</option>
                </select>
              </td>
              <td className="px-4 py-3"><Button type="submit" form={`course-update-${course.id}`} size="sm">Save</Button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
