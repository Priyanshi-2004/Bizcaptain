import { redirect } from "next/navigation";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import Link from "next/link";
import { BizCaptainLogo } from "@/components/brand/bizcaptain-logo";
import { LayoutDashboard, Users, Building2, CreditCard, LogOut, ShieldCheck } from "lucide-react";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Check platform admin status using service client (bypasses RLS)
  const service = createServiceClient();
  const { data: adminRow } = await service
    .from("platform_admins")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!adminRow) redirect("/dashboard");

  const NAV = [
    { href: "/admin",             label: "Overview",     icon: LayoutDashboard },
    { href: "/admin/businesses",  label: "Businesses",   icon: Building2 },
    { href: "/admin/users",       label: "Users",        icon: Users },
    { href: "/admin/plans",       label: "Plans",        icon: CreditCard },
  ];

  return (
    <div className="flex h-screen bg-slate-900 text-white overflow-hidden">
      <aside className="w-56 flex flex-col border-r border-white/10 shrink-0">
        <div className="px-4 py-4 border-b border-white/10 flex items-center gap-2">
          <BizCaptainLogo variant="white" size="sm" />
          <span className="text-xs font-semibold bg-red-500 px-1.5 py-0.5 rounded text-white ml-1">ADMIN</span>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-0.5">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-white/70 hover:bg-white/10 hover:text-white transition-colors">
              <Icon className="h-4 w-4 shrink-0" />{label}
            </Link>
          ))}
        </nav>
        <div className="p-3 border-t border-white/10">
          <div className="flex items-center gap-2 px-2 mb-2">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <p className="text-xs text-white/60">Platform Admin</p>
          </div>
          <form action="/api/auth/signout" method="POST">
            <button className="flex items-center gap-2 px-3 py-2 w-full text-sm text-white/60 hover:text-white hover:bg-white/10 rounded-lg">
              <LogOut className="h-4 w-4" />Sign out
            </button>
          </form>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto p-6">{children}</main>
    </div>
  );
}
