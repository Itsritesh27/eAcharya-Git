import type { Role } from "@/types/app";

export type NavIconName =
  | "Bookmark"
  | "BookOpen"
  | "ClipboardList"
  | "Award"
  | "Activity"
  | "FileClock"
  | "BarChart3"
  | "Flag"
  | "GraduationCap"
  | "LayoutDashboard"
  | "Library"
  | "MessagesSquare"
  | "MonitorPlay"
  | "Users"
  | "Video"
  | "Globe2"
  | "ChartNoAxesCombined";

export interface NavSection {
  /** One concise heading for a group of related tasks. */
  label?: string;
  items: NavItem[];
}

export interface NavItem {
  label: string;
  /** Icon NAME (a string), resolved inside the client component. */
  icon: NavIconName;
  href?: string;
}

/**
 * Role-focused navigation. Keep each destination in one place only:
 * account/profile actions live in the profile menu, and lab links live here
 * rather than being repeated in a pinned sidebar footer.
 */
export const DASHBOARD_NAV: Record<Role, NavSection[]> = {
  student: [
    { label: "Overview", items: [{ label: "Dashboard", icon: "LayoutDashboard", href: "/dashboard/student" }] },
    {
      label: "Learn",
      items: [
        { label: "My courses", icon: "BookOpen", href: "/dashboard/student/courses" },
        { label: "Video lessons", icon: "MonitorPlay", href: "/tutorials" },
        { label: "Resources", icon: "Library", href: "/dashboard/student/resources" },
        { label: "Live classes", icon: "Video", href: "/dashboard/student/live" },
      ],
    },
    {
      label: "Practice",
      items: [
        { label: "Assessments", icon: "ClipboardList", href: "/dashboard/student/assessments" },
        { label: "Results", icon: "Award", href: "/dashboard/student/results" },
      ],
    },
    {
      label: "Explore",
      items: [
        { label: "Geography Lab", icon: "Globe2", href: "/geography-lab" },
        { label: "Economics Lab", icon: "ChartNoAxesCombined", href: "/economics-lab" },
      ],
    },
    {
      label: "Community & saved",
      items: [
        { label: "Discussion forum", icon: "MessagesSquare", href: "/forum" },
        { label: "Bookmarks", icon: "Bookmark", href: "/dashboard/student/bookmarks" },
      ],
    },
  ],
  teacher: [
    { label: "Overview", items: [{ label: "Dashboard", icon: "LayoutDashboard", href: "/dashboard/teacher" }] },
    {
      label: "Teaching",
      items: [
        { label: "My courses", icon: "BookOpen", href: "/dashboard/teacher/courses" },
        { label: "Video content", icon: "MonitorPlay", href: "/dashboard/teacher/videos" },
        { label: "Student doubts", icon: "MessagesSquare", href: "/dashboard/teacher/doubts" },
        { label: "Live classes", icon: "Video", href: "/dashboard/teacher/live" },
        { label: "Translation review", icon: "Library", href: "/dashboard/teacher/language-review" },
      ],
    },
    {
      label: "Assess & track",
      items: [
        { label: "Assessments", icon: "ClipboardList", href: "/dashboard/teacher/assessments" },
        { label: "Submissions to grade", icon: "ClipboardList", href: "/dashboard/teacher/grading" },
        { label: "Analytics & reports", icon: "BarChart3", href: "/dashboard/teacher/analytics" },
        { label: "Students", icon: "GraduationCap", href: "/dashboard/teacher/students" },
      ],
    },
    {
      label: "Explore",
      items: [
        { label: "Geography Lab", icon: "Globe2", href: "/geography-lab" },
        { label: "Economics Lab", icon: "ChartNoAxesCombined", href: "/economics-lab" },
        { label: "Discussion forum", icon: "MessagesSquare", href: "/forum" },
      ],
    },
  ],
  admin: [
    {
      label: "Administration",
      items: [
        { label: "Overview", icon: "LayoutDashboard", href: "/dashboard/admin" },
        { label: "Users", icon: "Users", href: "/dashboard/admin/users" },
        { label: "Courses & teachers", icon: "BookOpen", href: "/dashboard/admin/courses" },
        { label: "Activity monitor", icon: "Activity", href: "/dashboard/admin/activities" },
        { label: "Audit log", icon: "FileClock", href: "/dashboard/admin/audit-log" },
        { label: "Forum reports", icon: "Flag", href: "/dashboard/admin/forum-reports" },
      ],
    },
    {
      label: "Platform",
      items: [
        { label: "Course catalogue", icon: "BookOpen", href: "/courses" },
        { label: "Discussion forum", icon: "MessagesSquare", href: "/forum" },
      ],
    },
    {
      label: "Explore",
      items: [
        { label: "Geography Lab", icon: "Globe2", href: "/geography-lab" },
        { label: "Economics Lab", icon: "ChartNoAxesCombined", href: "/economics-lab" },
      ],
    },
  ],
};
