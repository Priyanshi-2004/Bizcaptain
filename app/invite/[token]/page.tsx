import { createClient, createServiceClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { AcceptInviteButton } from "@/components/invite/accept-invite-button";
import { BizCaptainLogo } from "@/components/brand/bizcaptain-logo";
import { ROLE_LABELS } from "@/lib/permissions";
import type { MemberRole, Business } from "@/types/database";

export default async function InvitePage({ params }: { params: { token: string } }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Fetch invite regardless of auth state
  const service = createServiceClient();
  const { data: invite } = await service
    .from("business_members")
    .select("*, businesses(name, logo_url, slug)")
    .eq("invite_token", params.token)
    .eq("status", "pending")
    .maybeSingle() as {
      data: {
        id: string;
        role: MemberRole;
        invite_email: string | null;
        invite_expires_at: string | null;
        businesses: Pick<Business, "name" | "logo_url" | "slug">;
      } | null
    };

  if (!invite) {
    return (
      <div className="min-h-screen bg-light-bg flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-sm w-full text-center">
          <BizCaptainLogo className="justify-center mb-6" />
          <h1 className="text-xl font-bold text-text-dark mb-2">Invitation not found</h1>
          <p className="text-sm text-muted-foreground">This invitation link is invalid or has already been used.</p>
        </div>
      </div>
    );
  }

  const isExpired = invite.invite_expires_at ? new Date(invite.invite_expires_at) < new Date() : false;

  if (isExpired) {
    return (
      <div className="min-h-screen bg-light-bg flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-sm w-full text-center">
          <BizCaptainLogo className="justify-center mb-6" />
          <h1 className="text-xl font-bold text-text-dark mb-2">Invitation expired</h1>
          <p className="text-sm text-muted-foreground">Ask the business owner to send a new invitation.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-light-bg flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-lg p-8 max-w-sm w-full">
        <BizCaptainLogo className="justify-center mb-6" />
        <div className="text-center mb-6">
          {invite.businesses.logo_url && (
            <img src={invite.businesses.logo_url} alt="" className="h-16 w-16 rounded-xl object-cover mx-auto mb-3 border" />
          )}
          <h1 className="text-xl font-bold text-text-dark">You&apos;re invited!</h1>
          <p className="text-muted-foreground text-sm mt-2">
            Join <span className="font-semibold text-text-dark">{invite.businesses.name}</span> as{" "}
            <span className="font-semibold text-primary-blue">{ROLE_LABELS[invite.role]}</span>
          </p>
        </div>

        {!user ? (
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground text-center">Sign in or create an account to accept this invitation.</p>
            <a href={`/login?next=/invite/${params.token}`} className="block w-full">
              <button className="w-full py-2.5 px-4 bg-primary-blue text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">Sign in to accept</button>
            </a>
            <a href={`/register?next=/invite/${params.token}`} className="block w-full">
              <button className="w-full py-2.5 px-4 border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors">Create account</button>
            </a>
          </div>
        ) : (
          <AcceptInviteButton
            token={params.token}
            inviteId={invite.id}
            businessName={invite.businesses.name}
            role={invite.role}
          />
        )}
      </div>
    </div>
  );
}
