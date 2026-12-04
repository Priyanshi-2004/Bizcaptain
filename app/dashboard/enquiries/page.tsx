import { redirect } from "next/navigation";
import { requireBusinessContext } from "@/lib/get-business-context";
import { can } from "@/lib/permissions";
import { createClient } from "@/lib/supabase/server";
import { MessageSquare } from "lucide-react";
import { formatRelativeTime } from "@/lib/utils";
import type { Enquiry } from "@/types/database";
import { EnquiryStatusBadge } from "@/components/dashboard/enquiry-status-badge";
import { EnquiryDrawer } from "@/components/dashboard/enquiry-drawer";

export default async function EnquiriesPage() {
  const { business, role } = await requireBusinessContext();
  if (!can(role, "enquiries:read")) redirect("/dashboard");
  const supabase = createClient();
  const { data } = await supabase.from("enquiries").select("*").eq("business_id", business.id).order("created_at", { ascending: false }) as { data: Enquiry[] | null };
  const list = data ?? [];
  const counts = { new: 0, contacted: 0, follow_up: 0, converted: 0, closed: 0 };
  list.forEach(e => { if (e.status in counts) counts[e.status as keyof typeof counts]++; });

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-dark">Enquiries</h1>
        <p className="text-sm text-muted-foreground mt-0.5">{list.length} total · {counts.new} new</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {Object.entries(counts).map(([status, count]) => (
          <div key={status} className="flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-full border border-slate-100 text-xs font-medium shadow-sm">
            <EnquiryStatusBadge status={status as Enquiry["status"]} />
            <span className="text-muted-foreground">{count}</span>
          </div>
        ))}
      </div>
      {list.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center border-2 border-dashed border-blue-100 rounded-2xl bg-white">
          <div className="bg-blue-50 p-4 rounded-full mb-4"><MessageSquare className="h-8 w-8 text-primary-blue" /></div>
          <h3 className="font-semibold text-text-dark mb-1">No enquiries yet</h3>
          <p className="text-sm text-muted-foreground max-w-xs">Enquiries from your public store will appear here.</p>
        </div>
      )}
      {list.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Customer</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Product</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Received</th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-muted-foreground">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {list.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-50/50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-text-dark">{e.customer_name}</p>
                      <p className="text-xs text-muted-foreground">{e.customer_phone ?? e.customer_email ?? ""}</p>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">{e.product_name ?? "—"}</td>
                    <td className="px-4 py-3"><EnquiryStatusBadge status={e.status} /></td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">{formatRelativeTime(e.created_at)}</td>
                    <td className="px-4 py-3 text-right"><EnquiryDrawer enquiry={e} canUpdate={can(role, "enquiries:update_status")} canAddNote={can(role, "enquiries:add_note")} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
