import { redirect } from "next/navigation";
import { requireBusinessContext } from "@/lib/get-business-context";
import { can } from "@/lib/permissions";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Plus, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Order } from "@/types/database";
import { OrderStatusBadge } from "@/components/dashboard/order-status-badge";

export default async function OrdersPage() {
  const { business, role } = await requireBusinessContext();
  if (!can(role, "orders:read")) redirect("/dashboard");
  const supabase = createClient();
  const { data } = await supabase.from("orders").select("*").eq("business_id", business.id).order("created_at", { ascending: false }) as { data: Order[] | null };
  const list = data ?? [];
  const totalRevenue = list.filter(o => o.status !== "cancelled").reduce((s, o) => s + (o.total_amount ?? 0), 0);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-dark">Orders</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{list.length} order{list.length !== 1 ? "s" : ""} · {formatCurrency(totalRevenue)} total</p>
        </div>
        {can(role, "orders:create") && (
          <Button asChild><Link href="/dashboard/orders/new"><Plus className="h-4 w-4 mr-2" />Create order</Link></Button>
        )}
      </div>
      {list.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {(["pending","confirmed","processing","delivered"] as Order["status"][]).map((s) => (
            <div key={s} className="bg-white rounded-xl p-4 border border-slate-100 shadow-sm text-center">
              <p className="text-2xl font-bold text-text-dark">{list.filter(o => o.status === s).length}</p>
              <OrderStatusBadge status={s} />
            </div>
          ))}
        </div>
      )}
      {list.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center border-2 border-dashed border-blue-100 rounded-2xl bg-white">
          <div className="bg-blue-50 p-4 rounded-full mb-4"><ShoppingCart className="h-8 w-8 text-primary-blue" /></div>
          <h3 className="font-semibold text-text-dark mb-1">No orders yet</h3>
          {can(role, "orders:create") && <Button asChild className="mt-4"><Link href="/dashboard/orders/new"><Plus className="h-4 w-4 mr-2" />Create first order</Link></Button>}
        </div>
      )}
      {list.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Order #</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Customer</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Amount</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Date</th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-muted-foreground">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {list.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50/50">
                    <td className="px-4 py-3 font-mono text-xs font-medium text-primary-blue">{o.order_number}</td>
                    <td className="px-4 py-3"><p className="font-medium text-text-dark">{o.customer_name}</p>{o.customer_phone && <p className="text-xs text-muted-foreground">{o.customer_phone}</p>}</td>
                    <td className="px-4 py-3 font-semibold text-text-dark">{formatCurrency(o.total_amount)}</td>
                    <td className="px-4 py-3"><OrderStatusBadge status={o.status} /></td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">{formatDate(o.order_date)}</td>
                    <td className="px-4 py-3 text-right"><Button asChild variant="ghost" size="sm"><Link href={`/dashboard/orders/${o.id}`}>View</Link></Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
