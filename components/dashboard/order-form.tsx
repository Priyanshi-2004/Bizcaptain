"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Trash2, Loader2, Save, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/components/ui/use-toast";
import { formatCurrency } from "@/lib/utils";
import Link from "next/link";

interface LineItem { product_id: string; product_name: string; quantity: number; unit_price: number; total: number; }
interface Props {
  businessId: string;
  customers: { id: string; name: string; phone: string | null }[];
  products: { id: string; name: string; price: number | null; type: string }[];
}

const schema = z.object({
  customer_name: z.string().min(1, "Customer name required"),
  customer_phone: z.string().optional(),
  notes: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

export function OrderForm({ businessId, customers, products }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<LineItem[]>([]);

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<FormData>({ resolver: zodResolver(schema) });

  const addItem = () => setItems(prev => [...prev, { product_id: "", product_name: "", quantity: 1, unit_price: 0, total: 0 }]);
  const removeItem = (i: number) => setItems(prev => prev.filter((_, idx) => idx !== i));

  const updateItem = (i: number, field: keyof LineItem, value: string | number) => {
    setItems(prev => prev.map((item, idx) => {
      if (idx !== i) return item;
      const updated = { ...item, [field]: value };
      if (field === "product_id") {
        const p = products.find(p => p.id === value);
        if (p) { updated.product_name = p.name; updated.unit_price = p.price ?? 0; }
      }
      updated.total = updated.quantity * updated.unit_price;
      return updated;
    }));
  };

  const total = items.reduce((sum, i) => sum + i.total, 0);

  const onSubmit = async (data: FormData) => {
    if (items.length === 0) { toast({ title: "Add at least one item", variant: "destructive" }); return; }
    setLoading(true);
    const supabase = createClient();
    const orderNumber = `ORD-${Date.now().toString(36).toUpperCase()}`;
    const { data: order, error } = await supabase.from("orders").insert({
      business_id: businessId,
      order_number: orderNumber,
      customer_name: data.customer_name,
      customer_phone: data.customer_phone || null,
      status: "pending",
      total_amount: total,
      notes: data.notes || null,
      order_date: new Date().toISOString(),
    }).select().single();

    if (error || !order) {
      toast({ title: "Failed to create order", description: error?.message, variant: "destructive" });
      setLoading(false); return;
    }

    await supabase.from("order_items").insert(
      items.map(i => ({ order_id: order.id, product_id: i.product_id || null, product_name: i.product_name, quantity: i.quantity, unit_price: i.unit_price, total: i.total }))
    );

    toast({ title: "Order created!", description: orderNumber });
    router.push("/dashboard/orders");
    router.refresh();
  };

  const handleCustomerSelect = (customerId: string) => {
    const c = customers.find(c => c.id === customerId);
    if (c) { setValue("customer_name", c.name); setValue("customer_phone", c.phone ?? ""); }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Card className="border-0 shadow-sm">
        <CardContent className="pt-6 space-y-4">
          <h3 className="font-semibold text-sm text-text-dark">Customer</h3>
          {customers.length > 0 && (
            <div className="space-y-2">
              <Label>Select existing customer</Label>
              <Select onValueChange={handleCustomerSelect}>
                <SelectTrigger><SelectValue placeholder="Choose a customer…" /></SelectTrigger>
                <SelectContent>
                  {customers.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Customer name *</Label>
              <Input placeholder="Rahul Sharma" {...register("customer_name")} />
              {errors.customer_name && <p className="text-xs text-destructive">{errors.customer_name.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input placeholder="+91 98765 43210" {...register("customer_phone")} />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm">
        <CardContent className="pt-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm text-text-dark">Items</h3>
            <Button type="button" variant="outline" size="sm" onClick={addItem}><Plus className="h-3.5 w-3.5 mr-1" />Add item</Button>
          </div>

          {items.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">No items added yet. Click "Add item".</p>
          )}

          {items.map((item, i) => (
            <div key={i} className="grid grid-cols-12 gap-2 items-end">
              <div className="col-span-5">
                {products.length > 0 ? (
                  <Select onValueChange={(v) => updateItem(i, "product_id", v)}>
                    <SelectTrigger className="h-8 text-sm"><SelectValue placeholder="Product" /></SelectTrigger>
                    <SelectContent>
                      {products.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input className="h-8 text-sm" placeholder="Item name" value={item.product_name}
                    onChange={(e) => updateItem(i, "product_name", e.target.value)} />
                )}
              </div>
              <div className="col-span-2">
                <Input className="h-8 text-sm text-center" type="number" min={1} value={item.quantity}
                  onChange={(e) => updateItem(i, "quantity", parseInt(e.target.value) || 1)} />
              </div>
              <div className="col-span-2">
                <Input className="h-8 text-sm" type="number" step="0.01" placeholder="₹" value={item.unit_price || ""}
                  onChange={(e) => updateItem(i, "unit_price", parseFloat(e.target.value) || 0)} />
              </div>
              <div className="col-span-2 text-sm font-medium text-right pr-1">{formatCurrency(item.total)}</div>
              <div className="col-span-1">
                <Button type="button" variant="ghost" size="sm" className="h-8 w-8 p-0 text-destructive" onClick={() => removeItem(i)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}

          {items.length > 0 && (
            <div className="border-t pt-3 flex justify-end">
              <p className="font-semibold text-text-dark">Total: {formatCurrency(total)}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm">
        <CardContent className="pt-6">
          <div className="space-y-2">
            <Label>Notes (optional)</Label>
            <Textarea placeholder="Delivery instructions, special requests…" rows={2} {...register("notes")} />
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button variant="outline" asChild><Link href="/dashboard/orders"><ArrowLeft className="h-4 w-4 mr-2" />Back</Link></Button>
        <Button type="submit" disabled={loading} className="flex-1">
          {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
          Create order
        </Button>
      </div>
    </form>
  );
}
