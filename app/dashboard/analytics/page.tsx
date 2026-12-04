import { redirect } from "next/navigation";
import { requireBusinessContext } from "@/lib/get-business-context";
import { can } from "@/lib/permissions";
import { createClient } from "@/lib/supabase/server";
import type { Order, Enquiry } from "@/types/database";
import { formatCurrency } from "@/lib/utils";
import { AnalyticsCharts } from "@/components/dashboard/analytics-charts";
import { TrendingUp, ShoppingCart, MessageSquare, Users, Package } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
export default async function AnalyticsPage() {
  const { business, role } = await requireBusinessContext();
  if (!can(role, "analytics:read")) redirect("/dashboard");
  const supabase = createClient();
  const [ordersRes, enquiriesRes, customersRes, productsRes] = await Promise.all([
    supabase.from("orders").select("*").eq("business_id", business.id).order("order_date"),
    supabase.from("enquiries").select("*").eq("business_id", business.id).order("created_at"),
    supabase.from("customers").select("id", { count: "exact", head: true }).eq("business_id", business.id),
    supabase.from("products").select("id", { count: "exact", head: true }).eq("business_id", business.id),
  ]);
  const orders = (ordersRes.data ?? []) as Order[];
  const enquiries = (enquiriesRes.data ?? []) as Enquiry[];
  const totalRevenue = orders.filter(o => o.status !== "cancelled").reduce((s, o) => s + (o.total_amount ?? 0), 0);
  const convertedEnquiries = enquiries.filter(e => e.status === "converted").length;
  const stats = [
    { label: "Total revenue",    value: formatCurrency(totalRevenue),                                                                 icon: TrendingUp,    color: "text-emerald-600", bg: "bg-emerald-50" },
    { label: "Total orders",     value: String(orders.length),                                                                        icon: ShoppingCart,  color: "text-primary-blue",bg: "bg-blue-50"    },
    { label: "Total enquiries",  value: String(enquiries.length),                                                                     icon: MessageSquare, color: "text-amber-600",   bg: "bg-amber-50"   },
    { label: "Customers",        value: String(customersRes.count ?? 0),                                                              icon: Users,         color: "text-purple-600",  bg: "bg-purple-50"  },
    { label: "Products",         value: String(productsRes.count ?? 0),                                                               icon: Package,       color: "text-cyan-600",    bg: "bg-cyan-50"    },
    { label: "Conversion rate",  value: enquiries.length ? `${Math.round((convertedEnquiries/enquiries.length)*100)}%` : "—",        icon: TrendingUp,    color: "text-rose-600",    bg: "bg-rose-50"    },
  ];
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div><h1 className="text-2xl font-bold text-text-dark">Analytics</h1><p className="text-sm text-muted-foreground mt-0.5">Your business performance overview</p></div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label} className="border-0 shadow-sm"><CardContent className="p-5 flex items-center justify-between"><div><p className="text-xs text-muted-foreground">{label}</p><p className="text-2xl font-bold text-text-dark mt-1">{value}</p></div><div className={`${bg} p-3 rounded-xl`}><Icon className={`h-5 w-5 ${color}`} /></div></CardContent></Card>
        ))}
      </div>
      <AnalyticsCharts orders={orders} enquiries={enquiries} />
    </div>
  );
}
