import { cn } from "@/lib/utils";
import type { Order } from "@/types/database";

const CONFIG: Record<Order["status"], { label: string; className: string }> = {
  pending:    { label: "Pending",    className: "bg-yellow-100 text-yellow-700" },
  confirmed:  { label: "Confirmed",  className: "bg-blue-100 text-blue-700" },
  processing: { label: "Processing", className: "bg-indigo-100 text-indigo-700" },
  ready:      { label: "Ready",      className: "bg-cyan-100 text-cyan-700" },
  dispatched: { label: "Dispatched", className: "bg-purple-100 text-purple-700" },
  delivered:  { label: "Delivered",  className: "bg-emerald-100 text-emerald-700" },
  cancelled:  { label: "Cancelled",  className: "bg-red-100 text-red-500" },
};

export function OrderStatusBadge({ status }: { status: Order["status"] }) {
  const c = CONFIG[status] ?? CONFIG.pending;
  return (
    <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium", c.className)}>
      {c.label}
    </span>
  );
}
