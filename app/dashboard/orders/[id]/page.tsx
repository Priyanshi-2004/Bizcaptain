import { redirect, notFound } from "next/navigation";
import { requireBusinessContext } from "@/lib/get-business-context";
import { can } from "@/lib/permissions";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Order, OrderItem } from "@/types/database";
import { OrderStatusBadge } from "@/components/dashboard/order-status-badge";
import { OrderStatusUpdater } from "@/components/dashboard/order-status-updater";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
export default async function OrderDetailPage({ params }: { params: { id: string } }) {
  const { business, role } = await requireBusinessContext();
  if (!can(role, "orders:read")) redirect("/dashboard");
  const supabase = createClient();
  const { data: order } = await supabase.from("orders").select("*").eq("id", params.id).eq("business_id", business.id).maybeSingle() as { data: Order | null };
  if (!order) notFound();
  const { data: items } = await supabase.from("order_items").select("*").eq("order_id", order.id) as { data: OrderItem[] | null };
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild><Link href="/dashboard/orders"><ArrowLeft className="h-4 w-4" /></Link></Button>
        <div><h1 className="text-xl font-bold text-text-dark">{order.order_number}</h1><p className="text-sm text-muted-foreground">{formatDate(order.order_date)}</p></div>
      </div>
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Customer</h2><OrderStatusBadge status={order.status} />
        </div>
        <p className="font-medium">{order.customer_name}</p>
        {order.customer_phone && <p className="text-sm text-muted-foreground">{order.customer_phone}</p>}
      </div>
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5 space-y-3">
        <h2 className="font-semibold">Items</h2>
        {(items ?? []).map((item) => (
          <div key={item.id} className="flex justify-between text-sm"><span>{item.product_name} × {item.quantity}</span><span className="font-medium">{formatCurrency(item.total)}</span></div>
        ))}
        <div className="border-t pt-2 flex justify-between font-semibold"><span>Total</span><span>{formatCurrency(order.total_amount)}</span></div>
      </div>
      {order.notes && <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5"><h2 className="font-semibold mb-2">Notes</h2><p className="text-sm text-muted-foreground">{order.notes}</p></div>}
      {can(role, "orders:update_status") && (
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
          <h2 className="font-semibold mb-3">Update status</h2>
          <OrderStatusUpdater orderId={order.id} currentStatus={order.status} />
        </div>
      )}
    </div>
  );
}
