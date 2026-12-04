import { redirect, notFound } from "next/navigation";
import { requireBusinessContext } from "@/lib/get-business-context";
import { can } from "@/lib/permissions";
import { createClient } from "@/lib/supabase/server";
import { CustomerForm } from "@/components/dashboard/customer-form";
import type { Customer } from "@/types/database";
export default async function EditCustomerPage({ params }: { params: { id: string } }) {
  const { business, role } = await requireBusinessContext();
  if (!can(role, "customers:update")) redirect("/dashboard/customers");
  const supabase = createClient();
  const { data: customer } = await supabase.from("customers").select("*").eq("id", params.id).eq("business_id", business.id).maybeSingle() as { data: Customer | null };
  if (!customer) notFound();
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div><h1 className="text-2xl font-bold text-text-dark">Edit customer</h1></div>
      <CustomerForm businessId={business.id} customer={customer} />
    </div>
  );
}
