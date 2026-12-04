"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, ImagePlus, X, Save, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/components/ui/use-toast";
import type { Product } from "@/types/database";
import Link from "next/link";

const schema = z.object({
  name: z.string().min(1, "Product name is required"),
  description: z.string().optional(),
  category: z.string().optional(),
  sku: z.string().optional(),
  type: z.enum(["product", "service"]),
  price: z.string().optional(),
  status: z.enum(["draft", "published", "archived"]),
  is_featured: z.boolean(),
  is_available: z.boolean(),
});

type FormData = z.infer<typeof schema>;

const CATEGORIES = [
  "Electronics", "Furniture", "Clothing & Fashion", "Food & Beverages",
  "Beauty & Personal Care", "Health & Wellness", "Home & Decor",
  "Sports & Fitness", "Education", "Services", "Other",
];

export function ProductForm({ businessId, product }: { businessId: string; product?: Product }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const { register, handleSubmit, control, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: product?.name ?? "",
      description: product?.description ?? "",
      category: product?.category ?? "",
      sku: product?.sku ?? "",
      type: product?.type ?? "product",
      price: product?.price != null ? String(product.price) : "",
      status: product?.status ?? "draft",
      is_featured: product?.is_featured ?? false,
      is_available: product?.is_available ?? true,
    },
  });

  const uploadImage = async (file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "File too large", description: "Max 5MB per image", variant: "destructive" });
      return;
    }
    setUploading(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const ext = file.name.split(".").pop();
    const path = `${user.id}/products/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage.from("business-assets").upload(path, file, { upsert: false });
    if (error) {
      toast({ title: "Upload failed", description: error.message, variant: "destructive" });
      setUploading(false);
      return;
    }
    const { data: { publicUrl } } = supabase.storage.from("business-assets").getPublicUrl(path);
    setImages((prev) => [...prev, publicUrl]);
    setUploading(false);
  };

  const removeImage = (url: string) => setImages((prev) => prev.filter((i) => i !== url));

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    const supabase = createClient();

    const payload = {
      business_id: businessId,
      name: data.name,
      description: data.description || null,
      category: data.category || null,
      sku: data.sku || null,
      type: data.type,
      price: data.price ? parseFloat(data.price) : null,
      images,
      status: data.status,
      is_featured: data.is_featured,
      is_available: data.is_available,
    };

    const { error } = product
      ? await supabase.from("products").update(payload).eq("id", product.id)
      : await supabase.from("products").insert(payload);

    if (error) {
      toast({ title: "Save failed", description: error.message, variant: "destructive" });
      setLoading(false);
      return;
    }

    toast({ title: product ? "Product updated" : "Product added" });
    router.push("/dashboard/products");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Card className="border-0 shadow-sm">
        <CardContent className="pt-6 space-y-5">
          {/* Images */}
          <div className="space-y-2">
            <Label>Product images</Label>
            <div className="flex flex-wrap gap-3">
              {images.map((url) => (
                <div key={url} className="relative h-24 w-24 rounded-lg overflow-hidden border border-slate-200">
                  <img src={url} alt="" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeImage(url)}
                    className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-0.5 hover:bg-black"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
              {images.length < 5 && (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="h-24 w-24 rounded-lg border-2 border-dashed border-blue-200 bg-blue-50 flex flex-col items-center justify-center gap-1 hover:border-primary-blue hover:bg-blue-100 transition-colors"
                >
                  {uploading ? <Loader2 className="h-5 w-5 animate-spin text-primary-blue" /> : <ImagePlus className="h-5 w-5 text-primary-blue" />}
                  <span className="text-xs text-primary-blue">{uploading ? "Uploading…" : "Add image"}</span>
                </button>
              )}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && uploadImage(e.target.files[0])}
            />
            <p className="text-xs text-muted-foreground">Up to 5 images, max 5MB each</p>
          </div>

          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="name">Name *</Label>
            <Input id="name" placeholder="Product or service name" {...register("name")} />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" placeholder="Describe this product…" rows={3} {...register("description")} />
          </div>

          {/* Type + Category */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Type</Label>
              <Controller control={control} name="type" render={({ field }) => (
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="product">Product</SelectItem>
                    <SelectItem value="service">Service</SelectItem>
                  </SelectContent>
                </Select>
              )} />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Controller control={control} name="category" render={({ field }) => (
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              )} />
            </div>
          </div>

          {/* Price + SKU */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="price">Price (₹)</Label>
              <Input id="price" type="number" step="0.01" placeholder="0.00" {...register("price")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sku">SKU / Code</Label>
              <Input id="sku" placeholder="SKU-001" {...register("sku")} />
            </div>
          </div>

          {/* Status */}
          <div className="space-y-2">
            <Label>Status</Label>
            <Controller control={control} name="status" render={({ field }) => (
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                  <SelectItem value="archived">Archived</SelectItem>
                </SelectContent>
              </Select>
            )} />
          </div>

          {/* Toggles */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Available</p>
                <p className="text-xs text-muted-foreground">Show as available to customers</p>
              </div>
              <Controller control={control} name="is_available" render={({ field }) => (
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              )} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Featured</p>
                <p className="text-xs text-muted-foreground">Highlight this on your profile</p>
              </div>
              <Controller control={control} name="is_featured" render={({ field }) => (
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              )} />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button variant="outline" asChild><Link href="/dashboard/products"><ArrowLeft className="h-4 w-4 mr-2" /> Back</Link></Button>
        <Button type="submit" disabled={loading} className="flex-1">
          {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
          {product ? "Save changes" : "Add product"}
        </Button>
      </div>
    </form>
  );
}
