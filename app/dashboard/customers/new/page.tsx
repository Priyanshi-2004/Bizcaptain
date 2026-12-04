import { redirect } from "next/navigation";
import { requireBusinessContext } from "@/lib/get-business-context";
import { can } from "@/lib/permissions";
import { CustomerForm } from "@/components/dashboard/customer-form";
export default async function NewCustomerPage() {
  const { business, role } = await requireBusinessContext();
  if (!can(role, "customers:create")) redirect("/dashboard/customers");
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div><h1 className="text-2xl font-bold text-text-dark">Add customer</h1></div>
      <CustomerForm businessId={business.id} />
    </div>
  );
}
