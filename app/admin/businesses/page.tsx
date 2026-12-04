import { createServiceClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import { AdminBusinessActions } from "@/components/admin/admin-business-actions";

export default async function AdminBusinessesPage() {
  const supabase = createServiceClient();
  const { data: businesses } = await supabase
    .from("businesses")
    .select("id, name, slug, status, onboarding_completed, created_at, subscriptions(plans(name))")
    .order("created_at", { ascending: false })
    .limit(100) as { data: any[] | null };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Businesses</h1>
        <p className="text-sm text-white/50 mt-0.5">{businesses?.length ?? 0} total</p>
      </div>
      <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left px-4 py-3 text-xs font-medium text-white/40">Business</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-white/40">Plan</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-white/40">Status</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-white/40">Created</th>
                <th className="text-right px-4 py-3 text-xs font-medium text-white/40">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {(businesses ?? []).map((b) => (
                <tr key={b.id} className="hover:bg-white/5">
                  <td className="px-4 py-3">
                    <p className="font-medium">{b.name}</p>
                    <p className="text-xs text-white/40">{b.slug}</p>
                  </td>
                  <td className="px-4 py-3 text-white/60 capitalize">{b.subscriptions?.[0]?.plans?.name ?? "—"}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${b.status === "active" ? "bg-emerald-500/20 text-emerald-400" : b.status === "suspended" ? "bg-red-500/20 text-red-400" : "bg-white/10 text-white/50"}`}>
                      {b.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-white/40 text-xs">{formatDate(b.created_at)}</td>
                  <td className="px-4 py-3 text-right">
                    <AdminBusinessActions businessId={b.id} currentStatus={b.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
