import { redirect } from "next/navigation";
import { requireBusinessContext } from "@/lib/get-business-context";
import { can } from "@/lib/permissions";
import { ProductForm } from "@/components/dashboard/product-form";

export default async function NewProductPage() {
  const { business, role } = await requireBusinessContext();
  if (!can(role, "products:create")) redirect("/dashboard/products");
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-dark">Add product</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Add a product or service to your catalogue</p>
      </div>
      <ProductForm businessId={business.id} />
    </div>
  );
}
