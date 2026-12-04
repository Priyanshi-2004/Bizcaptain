import { createServiceClient } from "@/lib/supabase/server";
import { formatCurrency } from "@/lib/utils";
import { Check } from "lucide-react";
import type { Plan } from "@/types/database";

export default async function AdminPlansPage() {
  const supabase = createServiceClient();
  const { data: plans } = await supabase.from("plans").select("*").order("sort_order") as { data: Plan[] | null };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div><h1 className="text-2xl font-bold">Plans</h1><p className="text-sm text-white/50 mt-0.5">Platform subscription plans</p></div>
      <div className="grid gap-4 sm:grid-cols-3">
        {(plans ?? []).map((p) => (
          <div key={p.id} className="bg-white/5 border border-white/10 rounded-xl p-5 space-y-4">
            <div>
              <p className="font-bold text-lg">{p.display_name}</p>
              <p className="text-2xl font-bold mt-1">{p.price_monthly > 0 ? formatCurrency(p.price_monthly) : "Free"}<span className="text-sm font-normal text-white/40">{p.price_monthly > 0 ? "/mo" : ""}</span></p>
            </div>
            <div className="space-y-1 text-xs text-white/60">
              <p>Products: {p.max_products}</p>
              <p>Customers: {p.max_customers}</p>
              <p>Enquiries: {p.max_enquiries}</p>
              <p>Orders: {p.max_orders}</p>
              <p>Team members: {p.max_team_members}</p>
              <p>Businesses: {p.max_businesses}</p>
            </div>
            <ul className="space-y-1">
              {(p.features as string[]).map((f) => (
                <li key={f} className="flex items-center gap-2 text-xs text-white/70">
                  <Check className="h-3 w-3 text-emerald-400 shrink-0" />{f}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
