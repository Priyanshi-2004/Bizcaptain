/**
 * Server-side helper: resolves the current business and the caller's role.
 *
 * Usage in Server Components / Route Handlers:
 *   const ctx = await getBusinessContext()
 *   if (!ctx) redirect("/login")
 *   if (!can(ctx.role, "products:create")) redirect("/dashboard")
 */
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import type { MemberRole, Business } from "@/types/database";

export interface BusinessContext {
  business: Business;
  role: MemberRole;
  userId: string;
  isOwner: boolean;
}

/**
 * Returns the business context for the current user.
 * Preference order:
 *   1. `businessId` param (explicit switch)
 *   2. First business the user is an active member of
 * Returns null when the user has no businesses (→ onboarding).
 */
export async function getBusinessContext(businessId?: string): Promise<BusinessContext | null> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  // Resolve businessId: explicit param > cookie > first membership
  const cookieStore = cookies();
  const resolvedId = businessId ?? cookieStore.get("biz_id")?.value;

  let query = supabase
    .from("business_members")
    .select("role, business_id, businesses(*)")
    .eq("user_id", user.id)
    .eq("status", "active")
    .order("created_at", { ascending: true });

  if (resolvedId) {
    query = query.eq("business_id", resolvedId);
  }

  const { data: memberships, error: memberError } = await query.limit(1).maybeSingle() as {
    data: { role: MemberRole; business_id: string; businesses: Business } | null;
    error: unknown;
  };

  // Fallback: if migration not run yet, query by owner_id directly
  if (memberError || !memberships) {
    const bizQuery = supabase
      .from("businesses")
      .select("*")
      .eq("owner_id", user.id)
      .eq("onboarding_completed", true)
      .order("created_at", { ascending: true });

    const { data: biz } = resolvedId
      ? await (bizQuery as any).eq("id", resolvedId).maybeSingle()
      : await (bizQuery as any).limit(1).maybeSingle() as { data: Business | null };

    if (!biz) return null;
    return { business: biz as Business, role: "owner" as MemberRole, userId: user.id, isOwner: true };
  }

  if (!memberships) return null;

  return {
    business: memberships.businesses,
    role: memberships.role,
    userId: user.id,
    isOwner: memberships.role === "owner",
  };
}

/**
 * Like getBusinessContext but redirects instead of returning null.
 * Use this in dashboard pages for concise guards.
 */
export async function requireBusinessContext(businessId?: string): Promise<BusinessContext> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const ctx = await getBusinessContext(businessId);
  if (!ctx) redirect("/onboarding");
  return ctx;
}

/** Returns all businesses the user is an active member of. */
export async function getUserBusinesses(): Promise<Array<{ business: Business; role: MemberRole }>> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  // Try membership-based query first (Phase 3 migration applied)
  const { data, error } = await supabase
    .from("business_members")
    .select("role, businesses(*)")
    .eq("user_id", user.id)
    .eq("status", "active")
    .order("created_at", { ascending: true }) as {
      data: Array<{ role: MemberRole; businesses: Business }> | null;
      error: unknown;
    };

  // If status column doesn't exist yet (migration not run), fall back to owner_id query
  if (error) {
    const { data: fallback } = await supabase
      .from("businesses")
      .select("*")
      .eq("owner_id", user.id)
      .eq("onboarding_completed", true)
      .order("created_at", { ascending: true }) as { data: Business[] | null };

    return (fallback ?? []).map(b => ({ business: b, role: "owner" as MemberRole }));
  }

  // Filter out any rows where businesses is null (can happen if join fails)
  return (data ?? [])
    .filter(m => m.businesses != null)
    .map(m => ({ business: m.businesses, role: m.role }));
}
