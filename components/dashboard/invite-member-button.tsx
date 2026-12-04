"use client";

import { useState } from "react";
import { UserPlus, Loader2, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/components/ui/use-toast";
import { ASSIGNABLE_ROLES, ROLE_LABELS, ROLE_DESCRIPTIONS } from "@/lib/permissions";
import type { MemberRole } from "@/types/database";

function generateToken() {
  return Array.from(crypto.getRandomValues(new Uint8Array(24)))
    .map(b => b.toString(16).padStart(2, "0")).join("");
}

export function InviteMemberButton({ businessId, currentRole }: { businessId: string; currentRole: MemberRole }) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<MemberRole>("staff");
  const [loading, setLoading] = useState(false);
  const [inviteLink, setInviteLink] = useState("");
  const [copied, setCopied] = useState(false);

  const sendInvite = async () => {
    if (!email || !role) return;
    setLoading(true);
    const supabase = createClient();
    const token = generateToken();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(); // 7 days

    // Check if this email already has a pending invite to this business
    const { data: existing } = await supabase
      .from("business_members")
      .select("id, status")
      .eq("business_id", businessId)
      .eq("invite_email", email.trim().toLowerCase())
      .maybeSingle();

    if (existing) {
      const msg = existing.status === "active"
        ? "This person is already an active member."
        : "This email already has a pending invitation.";
      toast({ title: "Already invited", description: msg, variant: "destructive" });
      setLoading(false);
      return;
    }

    const { data: { user } } = await supabase.auth.getUser();

    // Use a deterministic placeholder UUID for pending invites so the unique(business_id, user_id)
    // constraint doesn't block multiple invites from the same owner.
    // The real user_id is set in accept-invite-button.tsx when the invitee accepts.
    const PENDING_PLACEHOLDER = "00000000-0000-0000-0000-000000000000";

    const { error } = await supabase.from("business_members").insert({
      business_id:        businessId,
      user_id:            PENDING_PLACEHOLDER,
      role,
      status:             "pending",
      invite_token:       token,
      invite_email:       email.trim().toLowerCase(),
      invite_expires_at:  expiresAt,
      invited_by:         user!.id,
    });

    if (error) {
      toast({ title: "Invite failed", description: error.message, variant: "destructive" });
      setLoading(false);
      return;
    }

    const link = `${window.location.origin}/invite/${token}`;
    setInviteLink(link);
    toast({ title: "Invitation created!", description: "Share the link below with your team member." });
    setLoading(false);
  };

  const copyLink = () => {
    navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const reset = () => { setEmail(""); setRole("staff"); setInviteLink(""); setOpen(false); };

  return (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) reset(); }}>
      <DialogTrigger asChild>
        <Button size="sm"><UserPlus className="h-4 w-4 mr-2" />Invite member</Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Invite team member</DialogTitle>
          <DialogDescription>Send an invitation link to add someone to your business.</DialogDescription>
        </DialogHeader>

        {!inviteLink ? (
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="invite-email">Email address</Label>
              <Input id="invite-email" type="email" placeholder="colleague@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Role</Label>
              <Select value={role} onValueChange={(v) => setRole(v as MemberRole)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {ASSIGNABLE_ROLES.map((r) => (
                    <SelectItem key={r} value={r}>
                      <div>
                        <p className="font-medium">{ROLE_LABELS[r]}</p>
                        <p className="text-xs text-muted-foreground">{ROLE_DESCRIPTIONS[r]}</p>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button className="w-full" onClick={sendInvite} disabled={loading || !email}>
              {loading ? <><Loader2 className="h-4 w-4 animate-spin mr-2" />Creating invite…</> : <><UserPlus className="h-4 w-4 mr-2" />Create invitation</>}
            </Button>
          </div>
        ) : (
          <div className="space-y-4 pt-2">
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3">
              <p className="text-sm font-medium text-emerald-800 mb-1">Invitation created!</p>
              <p className="text-xs text-emerald-700">Share this link with <strong>{email}</strong>. It expires in 7 days.</p>
            </div>
            <div className="space-y-2">
              <Label>Invitation link</Label>
              <div className="flex gap-2">
                <Input value={inviteLink} readOnly className="text-xs font-mono" />
                <Button size="sm" variant="outline" onClick={copyLink}>
                  {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
            </div>
            <Button variant="outline" className="w-full" onClick={reset}>Done</Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
