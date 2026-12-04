import { redirect } from "next/navigation";
import { requireBusinessContext } from "@/lib/get-business-context";
import { can } from "@/lib/permissions";
import { createClient } from "@/lib/supabase/server";
import {
  Package, Users, MessageSquare, ShoppingCart, ArrowRight,
  TrendingUp, Store, AlertTriangle, Plus, ArrowUpRight,
  CheckCircle2, Clock, Zap,
} from "lucide-react";
import Link from "next/link";
import { ROLE_LABELS } from "@/lib/permissions";
import { formatCurrency, formatRelativeTime } from "@/lib/utils";
import type { Enquiry, Order } from "@/types/database";

export default async function DashboardPage() {
  const ctx = await requireBusinessContext();
  const { business, role } = ctx;
  const supabase = createClient();

  if (ctx.business.status === "suspended") {
    return (
      <div className="max-w-lg mx-auto mt-20 p-8 bg-red-50 border border-red-200 rounded-2xl text-center animate-fade-in">
        <div className="h-14 w-14 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="h-7 w-7 text-red-500" />
        </div>
        <h2 className="font-bold text-lg text-red-800 mb-2">Account Suspended</h2>
        <p className="text-sm text-red-600">This business account has been suspended. Please contact support@bizcaptain.in</p>
      </div>
    );
  }

  const [products, customers, enquiries, orders, recentEnquiries, recentOrders] = await Promise.all([
    supabase.from("products").select("id", { count: "exact", head: true }).eq("business_id", business.id),
    supabase.from("customers").select("id", { count: "exact", head: true }).eq("business_id", business.id),
    supabase.from("enquiries").select("id", { count: "exact", head: true }).eq("business_id", business.id).eq("status", "new"),
    supabase.from("orders").select("id", { count: "exact", head: true }).eq("business_id", business.id).eq("status", "pending"),
    supabase.from("enquiries").select("id,customer_name,status,created_at,product_name").eq("business_id", business.id).order("created_at", { ascending: false }).limit(4),
    supabase.from("orders").select("id,order_number,customer_name,total_amount,status,created_at").eq("business_id", business.id).order("created_at", { ascending: false }).limit(4),
  ]);

  const typedRecentEnquiries = recentEnquiries as { data: Pick<Enquiry,"id"|"customer_name"|"status"|"created_at"|"product_name">[] | null };
  const typedRecentOrders    = recentOrders    as { data: Pick<Order,"id"|"order_number"|"customer_name"|"total_amount"|"status"|"created_at">[] | null };

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const stats = [
    {
      label: "Products",
      value: products.count ?? 0,
      icon: Package,
      iconBg: "bg-blue-50",
      iconColor: "text-primary-blue",
      href: "/dashboard/products",
      permission: "products:read" as const,
      trend: null,
    },
    {
      label: "Customers",
      value: customers.count ?? 0,
      icon: Users,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      href: "/dashboard/customers",
      permission: "customers:read" as const,
      trend: null,
    },
    {
      label: "New Enquiries",
      value: enquiries.count ?? 0,
      icon: MessageSquare,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
      href: "/dashboard/enquiries",
      permission: "enquiries:read" as const,
      trend: null,
    },
    {
      label: "Pending Orders",
      value: orders.count ?? 0,
      icon: ShoppingCart,
      iconBg: "bg-purple-50",
      iconColor: "text-purple-600",
      href: "/dashboard/orders",
      permission: "orders:read" as const,
      trend: null,
    },
  ];

  const ENQUIRY_STATUS_COLORS: Record<string, string> = {
    new: "bg-blue-50 text-blue-700 border-blue-200",
    contacted: "bg-yellow-50 text-yellow-700 border-yellow-200",
    follow_up: "bg-orange-50 text-orange-700 border-orange-200",
    converted: "bg-emerald-50 text-emerald-700 border-emerald-200",
    closed: "bg-slate-100 text-slate-500 border-slate-200",
  };

  const ORDER_STATUS_COLORS: Record<string, string> = {
    pending: "bg-yellow-50 text-yellow-700",
    confirmed: "bg-blue-50 text-blue-700",
    processing: "bg-indigo-50 text-indigo-700",
    delivered: "bg-emerald-50 text-emerald-700",
    cancelled: "bg-red-50 text-red-600",
  };

  const profileComplete = !!(business.logo_url && business.description && business.phone && business.is_published);

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">

      {/* ── Header ─────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <h1 className="text-2xl font-bold text-text-dark">{greeting} 👋</h1>
          </div>
          <p className="text-muted-foreground text-sm">
            Here&apos;s what&apos;s happening with{" "}
            <span className="font-semibold text-text-dark">{business.name}</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          {can(role, "products:create") && (
            <Link href="/dashboard/products/new"
              className="flex items-center gap-1.5 h-9 px-4 rounded-xl bg-primary-blue text-white text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm">
              <Plus className="h-4 w-4" />
              Add product
            </Link>
          )}
          {can(role, "business:read") && (
            <Link href={`/store/${business.slug}`} target="_blank"
              className="flex items-center gap-1.5 h-9 px-4 rounded-xl bg-white border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors shadow-xs">
              <Store className="h-4 w-4 text-primary-blue" />
              View store
              <ArrowUpRight className="h-3 w-3 text-slate-400" />
            </Link>
          )}
        </div>
      </div>

      {/* ── Profile completion nudge ────────────────────────── */}
      {!profileComplete && can(role, "business:update") && (
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary-blue to-bright-blue p-5 text-white shadow-hover">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_70%_50%,white,transparent)]" />
          <div className="relative flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <Zap className="h-4 w-4 text-yellow-300" />
                <p className="font-semibold text-sm">Complete your business profile</p>
              </div>
              <p className="text-xs text-white/80">Add your logo, description and contact info to attract more customers.</p>
            </div>
            <Link href="/dashboard/profile"
              className="flex items-center gap-2 h-8 px-4 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-semibold transition-colors shrink-0 backdrop-blur-sm">
              Complete profile <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* ── Stat cards ──────────────────────────────────────── */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {stats.filter(s => can(role, s.permission)).map(({ label, value, icon: Icon, iconBg, iconColor, href }) => (
          <Link key={label} href={href} className="group">
            <div className="card-hover p-5 h-full">
              <div className="flex items-start justify-between mb-4">
                <div className={`${iconBg} h-10 w-10 rounded-xl flex items-center justify-center`}>
                  <Icon className={`h-5 w-5 ${iconColor}`} />
                </div>
                <ArrowUpRight className="h-4 w-4 text-slate-300 group-hover:text-primary-blue transition-colors" />
              </div>
              <p className="text-3xl font-bold text-text-dark tabular-nums">{value}</p>
              <p className="text-xs text-muted-foreground mt-1">{label}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* ── Recent activity ─────────────────────────────────── */}
      <div className="grid gap-6 lg:grid-cols-2">

        {/* Recent Enquiries */}
        {can(role, "enquiries:read") && (
          <div className="card-base overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <h2 className="font-semibold text-sm text-text-dark">Recent Enquiries</h2>
              <Link href="/dashboard/enquiries" className="text-xs text-primary-blue hover:underline flex items-center gap-1">
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            {(typedRecentEnquiries.data ?? []).length === 0 ? (
              <div className="p-8 text-center">
                <MessageSquare className="h-8 w-8 text-slate-200 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No enquiries yet</p>
                <p className="text-xs text-slate-400 mt-1">Share your store link to start receiving enquiries</p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-50">
                {(typedRecentEnquiries.data ?? []).map((e) => (
                  <li key={e.id} className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50/50 transition-colors">
                    <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center shrink-0 text-xs font-bold text-slate-500">
                      {e.customer_name[0].toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-text-dark truncate">{e.customer_name}</p>
                      <p className="text-xs text-muted-foreground truncate">{e.product_name ?? "General enquiry"}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className={`text-2xs font-semibold px-2 py-0.5 rounded-full border capitalize ${ENQUIRY_STATUS_COLORS[e.status] ?? ""}`}>
                        {e.status.replace("_", " ")}
                      </span>
                      <span className="text-2xs text-slate-400">{formatRelativeTime(e.created_at)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Recent Orders */}
        {can(role, "orders:read") && (
          <div className="card-base overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <h2 className="font-semibold text-sm text-text-dark">Recent Orders</h2>
              <Link href="/dashboard/orders" className="text-xs text-primary-blue hover:underline flex items-center gap-1">
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            {(typedRecentOrders.data ?? []).length === 0 ? (
              <div className="p-8 text-center">
                <ShoppingCart className="h-8 w-8 text-slate-200 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No orders yet</p>
                {can(role, "orders:create") && (
                  <Link href="/dashboard/orders/new" className="text-xs text-primary-blue hover:underline mt-1 inline-block">
                    Create your first order →
                  </Link>
                )}
              </div>
            ) : (
              <ul className="divide-y divide-slate-50">
                {(typedRecentOrders.data ?? []).map((o) => (
                  <li key={o.id} className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50/50 transition-colors">
                    <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                      <ShoppingCart className="h-3.5 w-3.5 text-slate-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-text-dark truncate">{o.customer_name}</p>
                      <p className="text-xs text-muted-foreground font-mono">{o.order_number}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <p className="text-sm font-semibold text-text-dark">{formatCurrency(o.total_amount)}</p>
                      <span className={`text-2xs font-semibold px-2 py-0.5 rounded-full capitalize ${ORDER_STATUS_COLORS[o.status] ?? "bg-slate-100 text-slate-500"}`}>
                        {o.status}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* ── Quick actions ────────────────────────────────────── */}
      {[
        { label: "Add a product",   desc: "Build your catalogue",        href: "/dashboard/products/new", icon: Package,     permission: "products:create" as const },
        { label: "Add a customer",  desc: "Save a contact",              href: "/dashboard/customers/new",icon: Users,        permission: "customers:create" as const },
        { label: "Create an order", desc: "Record a sale",               href: "/dashboard/orders/new",   icon: ShoppingCart, permission: "orders:create" as const },
      ].filter(a => can(role, a.permission)).length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-text-dark mb-3">Quick actions</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { label: "Add a product",   desc: "Build your catalogue",  href: "/dashboard/products/new", icon: Package,     permission: "products:create" as const },
              { label: "Add a customer",  desc: "Save a contact",        href: "/dashboard/customers/new",icon: Users,        permission: "customers:create" as const },
              { label: "Create an order", desc: "Record a sale",         href: "/dashboard/orders/new",   icon: ShoppingCart, permission: "orders:create" as const },
            ].filter(a => can(role, a.permission)).map(({ label, desc, href, icon: Icon }) => (
              <Link key={label} href={href}
                className="group flex items-center gap-4 p-4 card-hover">
                <div className="bg-light-bg h-10 w-10 rounded-xl flex items-center justify-center group-hover:bg-blue-50 transition-colors shrink-0">
                  <Icon className="h-5 w-5 text-primary-blue" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-text-dark">{label}</p>
                  <p className="text-xs text-muted-foreground">{desc}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-primary-blue group-hover:translate-x-0.5 transition-all shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
