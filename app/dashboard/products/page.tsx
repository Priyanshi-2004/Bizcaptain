import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireBusinessContext } from "@/lib/get-business-context";
import { can } from "@/lib/permissions";
import Link from "next/link";
import { Plus, Package, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import type { Product } from "@/types/database";
import { DeleteProductButton } from "@/components/dashboard/delete-product-button";

export default async function ProductsPage() {
  const ctx = await requireBusinessContext();
  const { business, role } = ctx;
  const supabase = createClient();

  const { data: products } = await supabase
    .from("products")
    .select("*")
    .eq("business_id", business.id)
    .order("created_at", { ascending: false }) as { data: Product[] | null };

  const list = products ?? [];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-dark">Products</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{list.length} item{list.length !== 1 ? "s" : ""} in your catalogue</p>
        </div>
        {can(role, "products:create") && (
          <Button asChild>
            <Link href="/dashboard/products/new">
              <Plus className="h-4 w-4 mr-2" /> Add product
            </Link>
          </Button>
        )}
      </div>

      {/* Empty state */}
      {list.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center border-2 border-dashed border-blue-100 rounded-2xl bg-white">
          <div className="bg-blue-50 p-4 rounded-full mb-4">
            <Package className="h-8 w-8 text-primary-blue" />
          </div>
          <h3 className="font-semibold text-text-dark mb-1">No products yet</h3>
          <p className="text-sm text-muted-foreground mb-6 max-w-xs">Add your first product or service to start building your catalogue.</p>
          <Button asChild>
            <Link href="/dashboard/products/new"><Plus className="h-4 w-4 mr-2" /> Add your first product</Link>
          </Button>
        </div>
      )}

      {/* Product grid */}
      {list.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => (
            <div key={p.id} className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden flex flex-col">
              {/* Image */}
              <div className="h-40 bg-light-bg flex items-center justify-center overflow-hidden">
                {p.images && p.images.length > 0 ? (
                  <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                ) : (
                  <Package className="h-10 w-10 text-slate-300" />
                )}
              </div>
              {/* Info */}
              <div className="p-4 flex-1 flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-sm text-text-dark line-clamp-1">{p.name}</h3>
                  <Badge variant={p.status === "published" ? "default" : p.status === "archived" ? "secondary" : "outline"} className="text-xs shrink-0">
                    {p.status}
                  </Badge>
                </div>
                {p.category && <p className="text-xs text-muted-foreground">{p.category}</p>}
                {p.price != null && (
                  <p className="text-sm font-semibold text-primary-blue">{formatCurrency(p.price)}</p>
                )}
                <p className="text-xs text-muted-foreground capitalize">{p.type}</p>
              </div>
              <div className="px-4 pb-4 flex gap-2">
                {can(role, "products:update") && (
                  <Button asChild variant="outline" size="sm" className="flex-1">
                    <Link href={`/dashboard/products/${p.id}/edit`}>
                      <Pencil className="h-3 w-3 mr-1" /> Edit
                    </Link>
                  </Button>
                )}
                {can(role, "products:delete") && (
                  <DeleteProductButton productId={p.id} productName={p.name} />
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
