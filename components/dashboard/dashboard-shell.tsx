"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BizCaptainLogo } from "@/components/brand/bizcaptain-logo";
import { BusinessSwitcher } from "./business-switcher";
import { createClient } from "@/lib/supabase/client";
import { can } from "@/lib/permissions";
import {
  LayoutDashboard, Package, Users, MessageSquare, ShoppingCart,
  BarChart3, Settings, LogOut, Menu, X, Store, QrCode, UsersRound,
  CreditCard, Bell, HelpCircle, Search, ChevronRight,
} from "lucide-react";
import { cn, getInitials } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ROLE_LABELS } from "@/lib/permissions";
import type { BusinessWithRole, MemberRole } from "@/types/database";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

interface NavGroup {
  group: string;
  items: NavItem[];
}

interface Props {
  businesses: BusinessWithRole[];
  currentBusinessId: string;
  currentRole: MemberRole;
  userFullName: string;
  children: React.ReactNode;
}

export function DashboardShell({ businesses, currentBusinessId, currentRole, userFullName, children }: Props) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navGroups: NavGroup[] = [
    {
      group: "Main",
      items: [
        { href: "/dashboard",           label: "Overview",   icon: LayoutDashboard },
        { href: "/dashboard/enquiries", label: "Enquiries",  icon: MessageSquare },
        { href: "/dashboard/orders",    label: "Orders",     icon: ShoppingCart },
        { href: "/dashboard/customers", label: "Customers",  icon: Users },
      ].filter(i =>
        i.href === "/dashboard" ||
        (i.href === "/dashboard/enquiries" && can(currentRole, "enquiries:read")) ||
        (i.href === "/dashboard/orders"    && can(currentRole, "orders:read")) ||
        (i.href === "/dashboard/customers" && can(currentRole, "customers:read"))
      ),
    },
    {
      group: "Catalogue",
      items: [
        { href: "/dashboard/products", label: "Products & Services", icon: Package },
      ].filter(() => can(currentRole, "products:read")),
    },
    {
      group: "Insights",
      items: [
        { href: "/dashboard/analytics", label: "Business Insights", icon: BarChart3 },
      ].filter(() => can(currentRole, "analytics:read")),
    },
    {
      group: "Business",
      items: [
        { href: "/dashboard/profile",      label: "Business Profile", icon: Store },
        { href: "/dashboard/qr",           label: "QR Profile",       icon: QrCode },
        { href: "/dashboard/team",         label: "Team Management",  icon: UsersRound },
        { href: "/dashboard/subscription", label: "Subscription",     icon: CreditCard },
        { href: "/dashboard/settings",     label: "Settings",         icon: Settings },
      ].filter(i =>
        (i.href === "/dashboard/profile"      && can(currentRole, "business:update")) ||
        (i.href === "/dashboard/qr") ||
        (i.href === "/dashboard/team"         && can(currentRole, "team:read")) ||
        (i.href === "/dashboard/subscription" && can(currentRole, "subscription:read")) ||
        (i.href === "/dashboard/settings")
      ),
    },
  ].filter(g => g.items.length > 0);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    document.cookie = "biz_id=; path=/; max-age=0";
    window.location.href = "/login";
  };

  const isActive = (href: string) =>
    href === "/dashboard"
      ? pathname === href
      : pathname === href || pathname.startsWith(href + "/");

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
        <BizCaptainLogo size="sm" showTagline={false} />
        <button
          className="lg:hidden rounded-lg p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          onClick={() => setSidebarOpen(false)}
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Business Switcher */}
      <div className="px-4 py-3 border-b border-slate-100">
        <BusinessSwitcher businesses={businesses} currentBusinessId={currentBusinessId} />
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto space-y-5">
        {navGroups.map((group) => (
          <div key={group.group}>
            <p className="px-3 mb-1.5 text-2xs font-semibold text-slate-400 uppercase tracking-widest">
              {group.group}
            </p>
            <ul className="space-y-0.5">
              {group.items.map(({ href, label, icon: Icon, badge }) => {
                const active = isActive(href);
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      onClick={() => setSidebarOpen(false)}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150",
                        active
                          ? "bg-primary-blue text-white shadow-sm"
                          : "text-slate-600 hover:bg-slate-50 hover:text-primary-blue"
                      )}
                    >
                      <Icon className={cn("h-4 w-4 shrink-0", active ? "text-white" : "text-slate-400")} />
                      <span className="flex-1">{label}</span>
                      {badge !== undefined && badge > 0 && (
                        <span className={cn(
                          "text-2xs font-bold px-1.5 py-0.5 rounded-full min-w-[1.25rem] text-center",
                          active ? "bg-white/20 text-white" : "bg-primary-blue/10 text-primary-blue"
                        )}>
                          {badge > 99 ? "99+" : badge}
                        </span>
                      )}
                      {active && <ChevronRight className="h-3 w-3 text-white/60 shrink-0" />}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* User footer */}
      <div className="p-4 border-t border-slate-100 mt-auto">
        <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer mb-2">
          <div className="h-8 w-8 rounded-full bg-gradient-blue flex items-center justify-center shrink-0 shadow-sm">
            <span className="text-xs font-bold text-white">{getInitials(userFullName)}</span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-text-dark truncate">{userFullName || "User"}</p>
            <p className="text-2xs text-muted-foreground">{ROLE_LABELS[currentRole]}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 w-full px-3 py-2 rounded-xl text-xs font-medium text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-[#F8FAFF] overflow-hidden">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-navy/40 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 w-[220px] bg-white border-r border-slate-100 shadow-panel flex flex-col transition-transform duration-300 lg:static lg:shadow-none lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <SidebarContent />
      </aside>

      {/* Main area */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="sticky top-0 z-10 flex items-center gap-3 h-14 px-4 sm:px-6 bg-white/80 backdrop-blur-md border-b border-slate-100">
          {/* Mobile menu button */}
          <button
            className="lg:hidden rounded-xl p-1.5 text-slate-500 hover:bg-slate-100 transition-colors"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Mobile logo */}
          <div className="lg:hidden">
            <BizCaptainLogo size="sm" />
          </div>

          {/* Spacer */}
          <div className="flex-1" />

          {/* Header actions */}
          <div className="flex items-center gap-1.5">
            <button className="hidden sm:flex items-center gap-2 h-8 px-3 rounded-lg text-xs text-slate-500 hover:text-slate-700 hover:bg-slate-100 border border-slate-200 transition-colors">
              <Search className="h-3.5 w-3.5" />
              <span>Search</span>
              <kbd className="text-2xs bg-slate-100 border border-slate-200 rounded px-1 ml-1">⌘K</kbd>
            </button>
            <button className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors relative">
              <Bell className="h-4 w-4" />
            </button>
            <button className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors">
              <HelpCircle className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-4 sm:p-6 lg:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
