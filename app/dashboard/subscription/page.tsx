import { redirect } from "next/navigation";
import { requireBusinessContext } from "@/lib/get-business-context";
import { can } from "@/lib/permissions";
import { createClient } from "@/lib/supabase/server";
import type { SubscriptionWithPlan } from "@/types/database";
import { formatCurrency, formatDate } from "@/lib/utils";
import { UsageBar } from "@/components/dashboard/usage-bar";
import { Check, Zap } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function SubscriptionPage() {
  const { business, role } = await requireBusinessContext();
  if (!can(role, "subscription:read")) redirect("/dashboard");

  const supabase = createClient();
  const { data: sub } = await supabase
    .from("subscriptions")
    .select("*, plans(*)")
    .eq("business_id", business.id)
    .maybeSingle() as { data: SubscriptionWithPlan | null };

  // Count actual usage
  const [products, customers, enquiries, orders, members] = await Promise.all([
    supabase.from("products").select("id", { count: "exact", head: true }).eq("business_id", business.id),
    supabase.from("customers").select("id", { count: "exact", head: true }).eq("business_id", business.id),
    supabase.from("enquiries").select("id", { count: "exact", head: true }).eq("business_id", business.id),
    supabase.from("orders").select("id", { count: "exact", head: true }).eq("business_id", business.id),
    supabase.from("business_members").select("id", { count: "exact", head: true }).eq("business_id", business.id).eq("status", "active"),
  ]);

  const plan = sub?.plans;
  const usage = [
    { label: "Products",      current: products.count  ?? 0, max: plan?.max_products     ?? 10 },
    { label: "Customers",     current: customers.count ?? 0, max: plan?.max_customers    ?? 50 },
    { label: "Enquiries",     current: enquiries.count ?? 0, max: plan?.max_enquiries    ?? 100 },
    { label: "Orders",        current: orders.count    ?? 0, max: plan?.max_orders       ?? 50 },
    { label: "Team members",  current: members.count   ?? 0, max: plan?.max_team_members ?? 1 },
  ];

  const PLANS = ["free", "starter", "growth"] as const;

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-text-dark">Subscription</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Your current plan and usage</p>
      </div>

      {/* Current plan */}
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Current plan</CardTitle>
            <Badge className="capitalize">{sub?.status ?? "active"}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary-blue/10 flex items-center justify-center">
              <Zap className="h-5 w-5 text-primary-blue" />
            </div>
            <div>
              <p className="font-semibold text-text-dark text-lg">{plan?.display_name ?? "Free"}</p>
              <p className="text-sm text-muted-foreground">
                {plan?.price_monthly ? formatCurrency(plan.price_monthly) + "/month" : "Free forever"}
              </p>
            </div>
          </div>
          {sub?.current_period_end && (
            <p className="text-xs text-muted-foreground">Renews {formatDate(sub.current_period_end)}</p>
          )}
          {plan?.features && (
            <ul className="mt-3 space-y-1.5">
              {(plan.features as string[]).map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm text-slate-600">
                  <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />{f}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Usage */}
      <Card className="border-0 shadow-sm">
        <CardHeader><CardTitle className="text-base">Usage this period</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {usage.map((u) => <UsageBar key={u.label} {...u} />)}
        </CardContent>
      </Card>

      {/* Plan comparison */}
      <div>
        <h2 className="text-base font-semibold text-text-dark mb-4">Available plans</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { name: "Free", price: "₹0", period: "forever", features: ["1 business","10 products","50 customers","1 team member","QR code"], highlight: false },
            { name: "Starter", price: "₹499", period: "/month", features: ["50 products","200 customers","3 team members","Order management","Basic analytics"], highlight: true },
            { name: "Growth", price: "₹999", period: "/month", features: ["500 products","2000 customers","10 team members","3 businesses","Advanced analytics"], highlight: false },
          ].map((p) => (
            <div key={p.name} className={`rounded-xl border p-5 space-y-4 ${p.highlight ? "border-primary-blue shadow-md ring-1 ring-primary-blue" : "border-slate-100 shadow-sm bg-white"}`}>
              {p.highlight && <p className="text-xs font-semibold text-primary-blue uppercase tracking-wide">Most popular</p>}
              <div>
                <p className="font-bold text-lg text-text-dark">{p.name}</p>
                <p className="text-2xl font-bold text-text-dark mt-1">{p.price}<span className="text-sm font-normal text-muted-foreground">{p.period}</span></p>
              </div>
              <ul className="space-y-1.5">
                {p.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-xs text-slate-600">
                    <Check className="h-3 w-3 text-emerald-600 shrink-0" />{f}
                  </li>
                ))}
              </ul>
              {plan?.display_name === p.name ? (
                <div className="text-center text-xs font-medium text-primary-blue">Current plan</div>
              ) : (
                <div className="text-center text-xs text-muted-foreground">Contact support to upgrade</div>
              )}
            </div>
          ))}
        </div>
        <p className="text-xs text-muted-foreground text-center mt-4">
          To upgrade your plan, contact <a href="mailto:support@bizcaptain.in" className="text-primary-blue hover:underline">support@bizcaptain.in</a>
        </p>
      </div>
    </div>
  );
}
