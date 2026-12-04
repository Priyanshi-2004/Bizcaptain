import { redirect } from "next/navigation";
import { requireBusinessContext } from "@/lib/get-business-context";
import { can } from "@/lib/permissions";
import { createClient } from "@/lib/supabase/server";
import { Users, Mail, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDate, getInitials } from "@/lib/utils";
import { ROLE_LABELS, ROLE_DESCRIPTIONS } from "@/lib/permissions";
import type { MemberWithProfile, MemberRole } from "@/types/database";
import { InviteMemberButton } from "@/components/dashboard/invite-member-button";
import { MemberActions } from "@/components/dashboard/member-actions";

export default async function TeamPage() {
  const ctx = await requireBusinessContext();
  const { business, role, userId } = ctx;
  if (!can(role, "team:read")) redirect("/dashboard");

  const supabase = createClient();
  const { data: members } = await supabase
    .from("business_members")
    .select("*, profiles(full_name, email, avatar_url)")
    .eq("business_id", business.id)
    .order("created_at") as { data: MemberWithProfile[] | null };

  const list = members ?? [];
  const active = list.filter(m => m.status === "active");
  const pending = list.filter(m => m.status === "pending");

  const ROLE_COLORS: Record<MemberRole, string> = {
    owner:   "bg-navy text-white",
    admin:   "bg-primary-blue text-white",
    manager: "bg-blue-100 text-blue-700",
    staff:   "bg-slate-100 text-slate-600",
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-dark">Team</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {active.length} active member{active.length !== 1 ? "s" : ""}
            {pending.length > 0 && ` · ${pending.length} pending`}
          </p>
        </div>
        {can(role, "team:invite") && (
          <InviteMemberButton businessId={business.id} currentRole={role} />
        )}
      </div>

      {/* Role guide */}
      <div className="grid gap-2 sm:grid-cols-2">
        {(["owner","admin","manager","staff"] as MemberRole[]).map((r) => (
          <div key={r} className="bg-white rounded-xl border border-slate-100 p-3 flex items-start gap-3 shadow-sm">
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full shrink-0 mt-0.5 ${ROLE_COLORS[r]}`}>{ROLE_LABELS[r]}</span>
            <p className="text-xs text-muted-foreground leading-relaxed">{ROLE_DESCRIPTIONS[r]}</p>
          </div>
        ))}
      </div>

      {/* Active members */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 bg-slate-50">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
            <Users className="h-3.5 w-3.5" /> Active members
          </p>
        </div>
        {active.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">No active members yet.</p>
        ) : (
          <ul className="divide-y divide-slate-50">
            {active.map((m) => {
              const name = m.profiles?.full_name ?? m.invite_email ?? "Unknown";
              const email = m.profiles?.email ?? m.invite_email ?? "";
              const isMe = m.user_id === userId;
              return (
                <li key={m.id} className="flex items-center justify-between gap-4 px-4 py-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-9 w-9 rounded-full bg-primary-blue/10 flex items-center justify-center shrink-0">
                      <span className="text-xs font-semibold text-primary-blue">{getInitials(name)}</span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-text-dark flex items-center gap-1.5">
                        {name}
                        {isMe && <span className="text-xs text-muted-foreground">(you)</span>}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">{email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${ROLE_COLORS[m.role]}`}>
                      {ROLE_LABELS[m.role]}
                    </span>
                    {!isMe && can(role, "team:remove") && m.role !== "owner" && (
                      <MemberActions
                        memberId={m.id}
                        memberName={name}
                        currentMemberRole={m.role}
                        callerRole={role}
                      />
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Pending invitations */}
      {pending.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 bg-slate-50">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
              <Clock className="h-3.5 w-3.5" /> Pending invitations
            </p>
          </div>
          <ul className="divide-y divide-slate-50">
            {pending.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-4 px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-amber-100 flex items-center justify-center">
                    <Mail className="h-4 w-4 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-text-dark">{m.invite_email}</p>
                    {m.invite_expires_at && (
                      <p className="text-xs text-muted-foreground">Expires {formatDate(m.invite_expires_at)}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">{ROLE_LABELS[m.role]}</Badge>
                  {can(role, "team:remove") && (
                    <MemberActions memberId={m.id} memberName={m.invite_email ?? ""} currentMemberRole={m.role} callerRole={role} isPending />
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
