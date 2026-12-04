"use client";

import { useState } from "react";
import { Loader2, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/components/ui/use-toast";
import { ROLE_LABELS } from "@/lib/permissions";
import type { MemberRole } from "@/types/database";

export function AcceptInviteButton({ token, inviteId, businessName, role }: {
  token: string; inviteId: string; businessName: string; role: MemberRole;
}) {
  const [loading, setLoading] = useState(false);
  const [accepted, setAccepted] = useState(false);

  const accept = async () => {
    setLoading(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { toast({ title: "Please sign in first", variant: "destructive" }); setLoading(false); return; }

    const { error } = await supabase
      .from("business_members")
      .update({ status: "active", user_id: user.id, invite_token: null })
      .eq("id", inviteId);

    if (error) {
      toast({ title: "Failed to accept", description: error.message, variant: "destructive" });
      setLoading(false);
      return;
    }
    setAccepted(true);
    setLoading(false);
    setTimeout(() => { window.location.href = "/dashboard"; }, 1500);
  };

  const decline = async () => {
    setLoading(true);
    const supabase = createClient();
    await supabase.from("business_members").update({ status: "rejected" }).eq("id", inviteId);
    window.location.href = "/dashboard";
  };

  if (accepted) {
    return (
      <div className="text-center space-y-2">
        <CheckCircle className="h-10 w-10 text-emerald-500 mx-auto" />
        <p className="font-semibold text-emerald-700">Invitation accepted!</p>
        <p className="text-xs text-muted-foreground">Redirecting to your dashboard…</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <Button className="w-full" onClick={accept} disabled={loading}>
        {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
        Accept as {ROLE_LABELS[role]}
      </Button>
      <Button variant="outline" className="w-full" onClick={decline} disabled={loading}>
        Decline
      </Button>
    </div>
  );
}
