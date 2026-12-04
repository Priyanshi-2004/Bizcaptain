import { redirect } from "next/navigation";
import { requireBusinessContext } from "@/lib/get-business-context";
import { can } from "@/lib/permissions";
import { createClient } from "@/lib/supabase/server";
import { OrderForm } from "@/components/dashboard/order-form";
import type { Customer, Product } from "@/types/database";
export default async function NewOrderPage() {
  const { business, role } = await requireBusinessContext();
  if (!can(role, "orders:create")) redirect("/dashboard/orders");
  const supabase = createClient();
  const [{ data: customers }, { data: products }] = await Promise.all([
    supabase.from("customers").select("id, name, phone").eq("business_id", business.id).order("name"),
    supabase.from("products").select("id, name, price, type").eq("business_id", business.id).eq("status", "published"),
  ]);
  const typedCustomers = (customers ?? []) as Pick<Customer,"id"|"name"|"phone">[];
  const typedProducts  = (products  ?? []) as Pick<Product,"id"|"name"|"price"|"type">[];
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div><h1 className="text-2xl font-bold text-text-dark">Create order</h1></div>
      <OrderForm businessId={business.id} customers={typedCustomers} products={typedProducts} />
    </div>
  );
}
