import { redirect } from "next/navigation";
import { requireBusinessContext } from "@/lib/get-business-context";
import { can } from "@/lib/permissions";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Plus, Users, Phone, Mail, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDate, getInitials } from "@/lib/utils";
import type { Customer } from "@/types/database";
import { DeleteCustomerButton } from "@/components/dashboard/delete-customer-button";

export default async function CustomersPage() {
  const { business, role } = await requireBusinessContext();
  if (!can(role, "customers:read")) redirect("/dashboard");
  const supabase = createClient();
  const { data } = await supabase.from("customers").select("*").eq("business_id", business.id).order("created_at", { ascending: false }) as { data: Customer[] | null };
  const list = data ?? [];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-dark">Customers</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{list.length} contact{list.length !== 1 ? "s" : ""}</p>
        </div>
        {can(role, "customers:create") && (
          <Button asChild><Link href="/dashboard/customers/new"><Plus className="h-4 w-4 mr-2" />Add customer</Link></Button>
        )}
      </div>

      {list.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center border-2 border-dashed border-blue-100 rounded-2xl bg-white">
          <div className="bg-blue-50 p-4 rounded-full mb-4"><Users className="h-8 w-8 text-primary-blue" /></div>
          <h3 className="font-semibold text-text-dark mb-1">No customers yet</h3>
          <p className="text-sm text-muted-foreground mb-6 max-w-xs">Start building your customer database.</p>
          {can(role, "customers:create") && (
            <Button asChild><Link href="/dashboard/customers/new"><Plus className="h-4 w-4 mr-2" />Add first customer</Link></Button>
          )}
        </div>
      )}

      {list.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Customer</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Phone</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Email</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Added</th>
                  {can(role, "customers:update") && <th className="text-right px-4 py-3 text-xs font-medium text-muted-foreground">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {list.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-primary-blue/10 flex items-center justify-center shrink-0">
                          <span className="text-xs font-semibold text-primary-blue">{getInitials(c.name)}</span>
                        </div>
                        <div>
                          <p className="font-medium text-text-dark">{c.name}</p>
                          {c.address && <p className="text-xs text-muted-foreground line-clamp-1">{c.address}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {c.phone ? <a href={`tel:${c.phone}`} className="flex items-center gap-1 hover:text-primary-blue"><Phone className="h-3 w-3" />{c.phone}</a> : "—"}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {c.email ? <a href={`mailto:${c.email}`} className="flex items-center gap-1 hover:text-primary-blue"><Mail className="h-3 w-3" />{c.email}</a> : "—"}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">{formatDate(c.created_at)}</td>
                    {can(role, "customers:update") && (
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <Button asChild variant="ghost" size="sm"><Link href={`/dashboard/customers/${c.id}/edit`}><Pencil className="h-3.5 w-3.5" /></Link></Button>
                          {can(role, "customers:delete") && <DeleteCustomerButton customerId={c.id} customerName={c.name} />}
                        </div>
                      </td>
                    )}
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
