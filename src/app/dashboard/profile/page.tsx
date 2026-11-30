import type { Metadata } from "next";

import { ProfileForm } from "@/components/dashboard/profile-form";
import { Card, CardBody } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Profile" };
export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const session = await requireSession("/dashboard/profile");

  return (
    <>
      <PageHeader eyebrow="Account" title="Profile" description="Review your account details and update your display name." breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Profile" }]} />

      <Card className="max-w-xl">
        <CardBody className="space-y-6">
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-forest-500">Email</dt>
              <dd className="mt-0.5 break-all font-medium">{session.email ?? "Not available"}</dd>
            </div>
            <div>
              <dt className="text-forest-500">Role</dt>
              <dd className="mt-0.5 font-medium capitalize">{session.profile.role}</dd>
            </div>
          </dl>
          <ProfileForm initialName={session.profile.full_name} />
        </CardBody>
      </Card>
    </>
  );
}
