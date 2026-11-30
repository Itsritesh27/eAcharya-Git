import type { Metadata } from "next";
import Link from "next/link";
import { Activity, ArrowRight, BookOpen, FileClock, Flag, Users, type LucideIcon } from "lucide-react";

import { PageHeader } from "@/components/ui/page-header";
import { Card, CardBody } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import type { Role } from "@/types/app";

export const metadata: Metadata = { title: "Admin Dashboard" };
export const dynamic = "force-dynamic";

const ROLES: Role[] = ["student", "teacher", "admin"];

function Stat({ label, value }: { label: string; value: number | null }) {
  return (
    <li className="rounded-card border border-sage-200 bg-white p-5 shadow-card">
      <p className="text-sm font-medium capitalize text-forest-600">{label}s</p>
      <p className="mt-2 text-3xl font-extrabold tracking-tight text-forest-950">{value === null ? "—" : value.toLocaleString("en-IN")}</p>
    </li>
  );
}

function AdminAction({ icon: Icon, title, description, href, action }: {
  icon: LucideIcon;
  title: string;
  description: string;
  href: string;
  action: string;
}) {
  return (
    <Card>
      <CardBody className="flex h-full flex-col">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
          <Icon className="h-5 w-5" aria-hidden />
        </span>
        <h2 className="mt-4 text-lg font-bold">{title}</h2>
        <p className="mt-1 flex-1 text-sm leading-6 text-forest-600">{description}</p>
        <Link href={href} className="mt-5 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-brand-700 hover:underline">
          {action} <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </CardBody>
    </Card>
  );
}

export default async function AdminDashboardPage() {
  const session = await requireRole("admin");
  const supabase = await createClient();
  const counts = await Promise.all(
    ROLES.map(async (role) => {
      const { count, error } = await supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", role);
      return { role, count: error ? null : count ?? 0 };
    }),
  );

  return (
    <>
      <PageHeader eyebrow="Platform administration" title={`Welcome, ${session.profile.full_name.split(/\s+/)[0] || "Administrator"}`} description="A central place to manage access, course ownership, learning activity and community safety." />

      <section aria-labelledby="accounts-heading">
        <h2 id="accounts-heading" className="mb-3 text-sm font-semibold uppercase tracking-wide text-forest-600">Registered accounts</h2>
        <ul className="grid gap-3 sm:grid-cols-3">
          {counts.map(({ role, count }) => <Stat key={role} label={role} value={count} />)}
        </ul>
      </section>

      <section aria-labelledby="admin-actions-heading" className="mt-8">
        <h2 id="admin-actions-heading" className="mb-3 text-xl font-bold">Administration</h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <AdminAction
            icon={BookOpen}
            title="Courses & teacher assignments"
            description="Assign a lead teacher to a course and publish or return it to draft. Changes are recorded in the audit log."
            href="/dashboard/admin/courses"
            action="Manage courses"
          />
          <AdminAction
            icon={Activity}
            title="Learning activity monitor"
            description="Review students’ formative Geography Lab game attempts across the platform."
            href="/dashboard/admin/activities"
            action="View activity"
          />
          <AdminAction
            icon={FileClock}
            title="Audit log"
            description="Review course assignment, publication and account-role changes."
            href="/dashboard/admin/audit-log"
            action="Open audit log"
          />
          <AdminAction
            icon={Users}
            title="User management"
            description="Find accounts, review their current roles and update access. Role changes are checked on the server and again by the database."
            href="/dashboard/admin/users"
            action="Manage users"
          />
          <AdminAction
            icon={Flag}
            title="Forum moderation"
            description="Review member reports, apply reversible moderation actions and keep the discussion space safe."
            href="/dashboard/admin/forum-reports"
            action="Review reports"
          />
        </div>
      </section>
    </>
  );
}
