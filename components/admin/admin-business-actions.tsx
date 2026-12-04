"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/components/ui/use-toast";

export function AdminBusinessActions({ businessId, currentStatus }: { businessId: string; currentStatus: string }) {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(currentStatus);

  const toggle = async () => {
    setLoading(true);
    const newStatus = status === "suspended" ? "active" : "suspended";
    const supabase = createClient();
    const { error } = await supabase.from("businesses").update({ status: newStatus }).eq("id", businessId);
    if (error) toast({ title: "Update failed", description: error.message, variant: "destructive" });
    else { setStatus(newStatus); toast({ title: `Business ${newStatus}` }); }
    setLoading(false);
  };

  return (
    <Button
      size="sm"
      variant="outline"
      className={`text-xs border-white/20 text-white hover:text-white ${status === "suspended" ? "hover:bg-emerald-500/20" : "hover:bg-red-500/20"}`}
      onClick={toggle}
      disabled={loading}
    >
      {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : status === "suspended" ? "Reactivate" : "Suspend"}
    </Button>
  );
}
