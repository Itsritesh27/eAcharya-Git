import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

import { setUserRoleAction } from "@/lib/auth/actions";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { parsePage, sanitizeSearch } from "@/lib/learning/search";
import type { Profile, Role } from "@/types/app";

export const metadata: Metadata = { title: "User Management" };
export const dynamic = "force-dynamic";

const ROLES: Role[] = ["student", "teacher", "admin"];
const USERS_PER_PAGE = 50;
const first = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; p?: string | string[] }>;
}) {
  const params = await searchParams;
  const q = sanitizeSearch(first(params.q));
  const page = parsePage(first(params.p));
  const from = (page - 1) * USERS_PER_PAGE;
  const session = await requireRole("admin");
  const supabase = await createClient();

  // Admin-only RLS permits reading profiles. Email addresses are not needed here.
  let listQuery = supabase
    .from("profiles")
    .select("id, full_name, role, created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, from + USERS_PER_PAGE - 1);
  if (q) listQuery = listQuery.ilike("full_name", `%${q}%`);
  const { data, count } = await listQuery;
  const users = (data ?? []) as Pick<Profile, "id" | "full_name" | "role" | "created_at">[];
  const total = count ?? users.length;
  const pages = Math.max(1, Math.ceil(total / USERS_PER_PAGE));
  const pageHref = (nextPage: number) => {
    const search = new URLSearchParams({ ...(q ? { q } : {}), p: String(nextPage) });
    return `/dashboard/admin/users?${search.toString()}#users`;
  };

  return (
    <>
      <div className="mb-6">
        <Link href="/dashboard/admin" className="mb-3 inline-flex min-h-9 items-center gap-2 text-sm font-semibold text-brand-700 hover:underline">
          <ArrowLeft className="h-4 w-4" aria-hidden /> Admin overview
        </Link>
        <h1 className="text-2xl font-extrabold sm:text-3xl">User management</h1>
        <p className="mt-1 text-forest-600">Search registered accounts and manage their roles. Role changes are verified on the server and enforced by the database.</p>
      </div>

      <section id="users" aria-labelledby="users-heading">
        <div className="mb-3 flex items-center gap-2">
          <Users className="h-5 w-5 text-brand-700" aria-hidden />
          <h2 id="users-heading" className="text-lg font-bold">Registered users</h2>
        </div>
        <form method="get" action="/dashboard/admin/users#users" role="search" className="mb-4 flex flex-wrap gap-2">
          <label htmlFor="user-search" className="sr-only">Search users by name</label>
          <input
            id="user-search"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Search by name"
            className="h-11 w-full max-w-sm rounded-xl border border-sage-300 bg-white px-3.5 text-base text-forest-900 sm:text-sm"
          />
          <Button type="submit" variant="secondary">Search users</Button>
          {q && <Link href="/dashboard/admin/users#users" className="inline-flex h-11 items-center px-3 text-sm font-semibold text-brand-700 hover:underline">Clear</Link>}
        </form>

        <div className="overflow-x-auto rounded-card border border-sage-200 bg-white shadow-card">
          <table className="w-full min-w-[32rem] text-left text-sm">
            <caption className="sr-only">Registered users and their roles</caption>
            <thead className="border-b border-sage-200 bg-sage-50 text-xs uppercase tracking-wide text-forest-600">
              <tr>
                <th scope="col" className="px-4 py-3">Name</th>
                <th scope="col" className="px-4 py-3">Role</th>
                <th scope="col" className="px-4 py-3">Change role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sage-100">
              {users.map((user) => (
                <tr key={user.id}>
                  <td className="px-4 py-3 font-medium">{user.full_name || "(no name)"}</td>
                  <td className="px-4 py-3 capitalize">{user.role}</td>
                  <td className="px-4 py-3">
                    {user.id === session.userId ? <span className="text-forest-500">This is you</span> : (
                      <form action={setUserRoleAction} className="flex items-center gap-2">
                        <input type="hidden" name="userId" value={user.id} />
                        <label className="sr-only" htmlFor={`role-${user.id}`}>Role for {user.full_name || "user"}</label>
                        <select id={`role-${user.id}`} name="role" defaultValue={user.role} className="h-9 rounded-lg border border-sage-300 bg-white px-2 text-sm capitalize">
                          {ROLES.map((role) => <option key={role} value={role}>{role}</option>)}
                        </select>
                        <Button type="submit" size="sm" variant="secondary">Save</Button>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {users.length === 0 && <p className="mt-3 text-sm text-forest-600">No users match that search.</p>}
        <nav aria-label="User pages" className="mt-4 flex items-center justify-between text-sm">
          <span className="text-forest-600">Page {Math.min(page, pages)} of {pages} · {total} users</span>
          <span className="flex gap-2">
            {page > 1 && <Link href={pageHref(page - 1)} className="rounded-lg border border-sage-300 bg-white px-3 py-2 font-semibold hover:bg-sage-50">Previous</Link>}
            {page < pages && <Link href={pageHref(page + 1)} className="rounded-lg border border-sage-300 bg-white px-3 py-2 font-semibold hover:bg-sage-50">Next</Link>}
          </span>
        </nav>
      </section>
    </>
  );
}
