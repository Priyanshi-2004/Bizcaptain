import { createServiceClient } from "@/lib/supabase/server";
import { Users, Building2, CreditCard, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";

export default async function AdminDashboard() {
  const supabase = createServiceClient();

  const [usersRes, businessesRes, subsRes, recentBizRes] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase.from("businesses").select("id", { count: "exact", head: true }),
    supabase.from("subscriptions").select("id, status, plans(name)", { count: "exact" }),
    supabase.from("businesses").select("id, name, status, created_at").order("created_at", { ascending: false }).limit(10),
  ]);

  const subDist: Record<string, number> = {};
  (subsRes.data ?? []).forEach((s: any) => {
    const name = s.plans?.name ?? "unknown";
    subDist[name] = (subDist[name] ?? 0) + 1;
  });

  const stats = [
    { label: "Total users",      value: usersRes.count ?? 0,      icon: Users,      color: "text-blue-400",   bg: "bg-blue-500/10" },
    { label: "Total businesses", value: businessesRes.count ?? 0, icon: Building2,  color: "text-purple-400", bg: "bg-purple-500/10" },
    { label: "Subscriptions",    value: subsRes.count ?? 0,       icon: CreditCard, color: "text-emerald-400",bg: "bg-emerald-500/10" },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Platform Overview</h1>
        <p className="text-sm text-white/50 mt-0.5">TechYanshi Business Suite admin dashboard</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label} className="border-white/10 bg-white/5 text-white">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs text-white/50">{label}</p>
                <p className="text-3xl font-bold mt-1">{value}</p>
              </div>
              <div className={`${bg} p-3 rounded-xl`}><Icon className={`h-6 w-6 ${color}`} /></div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Plan distribution */}
        <Card className="border-white/10 bg-white/5 text-white">
          <CardHeader><CardTitle className="text-sm text-white/70">Plan distribution</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {Object.entries(subDist).map(([plan, count]) => (
              <div key={plan} className="flex items-center justify-between">
                <span className="text-sm capitalize">{plan}</span>
                <div className="flex items-center gap-2">
                  <div className="h-1.5 w-24 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-primary-blue rounded-full" style={{ width: `${(count / (subsRes.count || 1)) * 100}%` }} />
                  </div>
                  <span className="text-sm font-semibold">{count}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Recent businesses */}
        <Card className="border-white/10 bg-white/5 text-white">
          <CardHeader><CardTitle className="text-sm text-white/70">Recent businesses</CardTitle></CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {(recentBizRes.data ?? []).map((b: any) => (
                <li key={b.id} className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{b.name}</p>
                    <p className="text-xs text-white/40">{formatDate(b.created_at)}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${b.status === "active" ? "bg-emerald-500/20 text-emerald-400" : b.status === "suspended" ? "bg-red-500/20 text-red-400" : "bg-white/10 text-white/50"}`}>
                    {b.status}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
