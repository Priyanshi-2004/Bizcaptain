"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/components/ui/use-toast";
import { OrderStatusBadge } from "./order-status-badge";
import type { Order } from "@/types/database";
import { useRouter } from "next/navigation";

const PIPELINE: Order["status"][] = ["pending","confirmed","processing","ready","dispatched","delivered"];

export function OrderStatusUpdater({ orderId, currentStatus }: { orderId: string; currentStatus: Order["status"] }) {
  const [status, setStatus] = useState<Order["status"]>(currentStatus);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const update = async (newStatus: Order["status"]) => {
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.from("orders").update({ status: newStatus }).eq("id", orderId);
    if (error) { toast({ title: "Update failed", description: error.message, variant: "destructive" }); }
    else { setStatus(newStatus); toast({ title: "Status updated" }); router.refresh(); }
    setLoading(false);
  };

  const cancel = async () => update("cancelled");

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {PIPELINE.map((s) => (
          <button key={s} onClick={() => update(s)} disabled={loading || s === status}
            className={`text-xs rounded-full px-3 py-1.5 border transition-all ${s === status ? "opacity-50 cursor-not-allowed" : "hover:scale-105"}`}>
            <OrderStatusBadge status={s} />
          </button>
        ))}
      </div>
      {status !== "cancelled" && status !== "delivered" && (
        <Button variant="outline" size="sm" className="text-destructive hover:bg-red-50" onClick={cancel} disabled={loading}>
          {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : null}
          Cancel order
        </Button>
      )}
    </div>
  );
}
