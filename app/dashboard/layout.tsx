import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getUserBusinesses } from "@/lib/get-business-context";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import type { BusinessWithRole } from "@/types/database";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const memberships = await getUserBusinesses();
  if (memberships.length === 0) redirect("/onboarding");

  // Resolve active business from cookie or first membership
  const cookieStore = cookies();
  const cookieBizId = cookieStore.get("biz_id")?.value;
  const activeMembership = memberships.find(m => m.business.id === cookieBizId) ?? memberships[0];

  const businesses: BusinessWithRole[] = memberships.map(m => ({
    ...m.business,
    role: m.role,
  }));

  return (
    <DashboardShell
      businesses={businesses}
      currentBusinessId={activeMembership.business.id}
      currentRole={activeMembership.role}
      userFullName={user.user_metadata?.full_name ?? user.email ?? ""}
    >
      {children}
    </DashboardShell>
  );
}
