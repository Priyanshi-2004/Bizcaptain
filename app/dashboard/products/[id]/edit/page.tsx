import { redirect, notFound } from "next/navigation";
import { requireBusinessContext } from "@/lib/get-business-context";
import { can } from "@/lib/permissions";
import { createClient } from "@/lib/supabase/server";
import { ProductForm } from "@/components/dashboard/product-form";
import type { Product } from "@/types/database";

export default async function EditProductPage({ params }: { params: { id: string } }) {
  const { business, role } = await requireBusinessContext();
  if (!can(role, "products:update")) redirect("/dashboard/products");
  const supabase = createClient();
  const { data: product } = await supabase.from("products").select("*").eq("id", params.id).eq("business_id", business.id).maybeSingle() as { data: Product | null };
  if (!product) notFound();
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-dark">Edit product</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Update your product details</p>
      </div>
      <ProductForm businessId={business.id} product={product} />
    </div>
  );
}
