"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Save, ImagePlus, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/components/ui/use-toast";
import { getPublicStoreUrl } from "@/lib/utils";
import type { Business } from "@/types/database";
import Link from "next/link";

const CATEGORIES = ["Retail & Shopping","Furniture & Interior","Salon & Beauty","Coaching & Education","Healthcare & Clinic","Restaurant & Cafe","Service Provider","Wholesale & Distribution","Electronics & Tech","Fashion & Clothing","Other"];
const BRAND_COLORS = ["#1264D8","#071B49","#168BFF","#0F766E","#9F1239","#7C3AED","#B45309","#059669","#DC2626"];

const schema = z.object({
  name: z.string().min(2),
  category: z.string().optional(),
  description: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  website: z.string().url().optional().or(z.literal("")),
  whatsapp_number: z.string().optional(),
  brand_color: z.string(),
  is_published: z.boolean(),
  show_prices_publicly: z.boolean(),
});
type FormData = z.infer<typeof schema>;

export function ProfileForm({ business }: { business: Business }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [logoUrl, setLogoUrl] = useState(business.logo_url ?? "");
  const [coverUrl, setCoverUrl] = useState(business.cover_url ?? "");
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const logoRef = useRef<HTMLInputElement>(null);
  const coverRef = useRef<HTMLInputElement>(null);

  const { register, handleSubmit, control, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: business.name,
      category: business.category ?? "",
      description: business.description ?? "",
      email: business.email ?? "",
      phone: business.phone ?? "",
      address: business.address ?? "",
      city: business.city ?? "",
      state: business.state ?? "",
      website: business.website ?? "",
      whatsapp_number: business.whatsapp_number ?? "",
      brand_color: business.brand_color ?? "#1264D8",
      is_published: business.is_published,
      show_prices_publicly: business.show_prices_publicly,
    },
  });

  const brandColor = watch("brand_color");

  const uploadImage = async (file: File, type: "logo" | "cover") => {
    if (file.size > 5 * 1024 * 1024) { toast({ title: "Max 5MB", variant: "destructive" }); return; }
    type === "logo" ? setUploadingLogo(true) : setUploadingCover(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const ext = file.name.split(".").pop();
    const path = `${user!.id}/${type}-${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("business-assets").upload(path, file, { upsert: true });
    if (!error) {
      const { data: { publicUrl } } = supabase.storage.from("business-assets").getPublicUrl(path);
      type === "logo" ? setLogoUrl(publicUrl) : setCoverUrl(publicUrl);
    } else toast({ title: "Upload failed", description: error.message, variant: "destructive" });
    type === "logo" ? setUploadingLogo(false) : setUploadingCover(false);
  };

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.from("businesses").update({
      ...data,
      logo_url: logoUrl || null,
      cover_url: coverUrl || null,
      email: data.email || null,
      website: data.website || null,
      category: data.category || null,
      description: data.description || null,
      phone: data.phone || null,
      address: data.address || null,
      city: data.city || null,
      state: data.state || null,
      whatsapp_number: data.whatsapp_number || null,
      updated_at: new Date().toISOString(),
    }).eq("id", business.id);
    if (error) { toast({ title: "Save failed", description: error.message, variant: "destructive" }); }
    else { toast({ title: "Profile saved!" }); router.refresh(); }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Store link */}
      <div className="flex items-center gap-2 text-sm bg-blue-50 border border-blue-100 rounded-lg px-4 py-3">
        <span className="text-muted-foreground">Your store:</span>
        <Link href={getPublicStoreUrl(business.slug)} target="_blank" className="text-primary-blue font-medium hover:underline flex items-center gap-1">
          {getPublicStoreUrl(business.slug)} <ExternalLink className="h-3 w-3" />
        </Link>
      </div>

      {/* Images */}
      <Card className="border-0 shadow-sm">
        <CardHeader><CardTitle className="text-base">Branding</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {/* Logo */}
            <div>
              <Label className="text-xs mb-2 block">Logo</Label>
              <div onClick={() => logoRef.current?.click()}
                className="h-24 w-24 rounded-xl border-2 border-dashed border-blue-200 bg-blue-50 cursor-pointer flex items-center justify-center overflow-hidden hover:border-primary-blue transition-colors">
                {logoUrl ? <img src={logoUrl} alt="Logo" className="h-full w-full object-cover" />
                  : uploadingLogo ? <Loader2 className="h-5 w-5 animate-spin text-primary-blue" />
                  : <ImagePlus className="h-5 w-5 text-primary-blue" />}
              </div>
              <input ref={logoRef} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadImage(e.target.files[0], "logo")} />
            </div>
            {/* Cover */}
            <div className="flex-1">
              <Label className="text-xs mb-2 block">Cover image</Label>
              <div onClick={() => coverRef.current?.click()}
                className="h-24 rounded-xl border-2 border-dashed border-blue-200 bg-blue-50 cursor-pointer flex items-center justify-center overflow-hidden hover:border-primary-blue transition-colors">
                {coverUrl ? <img src={coverUrl} alt="Cover" className="h-full w-full object-cover" />
                  : uploadingCover ? <Loader2 className="h-5 w-5 animate-spin text-primary-blue" />
                  : <ImagePlus className="h-5 w-5 text-primary-blue" />}
              </div>
              <input ref={coverRef} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadImage(e.target.files[0], "cover")} />
            </div>
          </div>
          {/* Brand color */}
          <div>
            <Label className="text-xs mb-2 block">Brand color</Label>
            <div className="flex flex-wrap gap-2">
              {BRAND_COLORS.map((c) => (
                <button key={c} type="button" onClick={() => setValue("brand_color", c)}
                  className={`h-8 w-8 rounded-full border-2 transition-transform hover:scale-110 ${brandColor === c ? "border-navy scale-110" : "border-transparent"}`}
                  style={{ backgroundColor: c }} />
              ))}
              <input type="color" value={brandColor} onChange={(e) => setValue("brand_color", e.target.value)} className="h-8 w-10 rounded cursor-pointer p-0.5 border border-slate-200" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Basic info */}
      <Card className="border-0 shadow-sm">
        <CardHeader><CardTitle className="text-base">Basic info</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2"><Label>Business name *</Label><Input {...register("name")} />{errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}</div>
          <div className="space-y-2">
            <Label>Category</Label>
            <Controller control={control} name="category" render={({ field }) => (
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>{CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            )} />
          </div>
          <div className="space-y-2"><Label>Description</Label><Textarea rows={3} {...register("description")} /></div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Email</Label><Input type="email" {...register("email")} /></div>
            <div className="space-y-2"><Label>Phone</Label><Input {...register("phone")} /></div>
          </div>
          <div className="space-y-2"><Label>Address</Label><Input {...register("address")} /></div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label>City</Label><Input {...register("city")} /></div>
            <div className="space-y-2"><Label>State</Label><Input {...register("state")} /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Website</Label><Input placeholder="https://" {...register("website")} /></div>
            <div className="space-y-2"><Label>WhatsApp number</Label><Input placeholder="+91…" {...register("whatsapp_number")} /></div>
          </div>
        </CardContent>
      </Card>

      {/* Visibility */}
      <Card className="border-0 shadow-sm">
        <CardHeader><CardTitle className="text-base">Visibility</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div><p className="text-sm font-medium">Published</p><p className="text-xs text-muted-foreground">Make your profile visible to customers</p></div>
            <Controller control={control} name="is_published" render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} />} />
          </div>
          <div className="flex items-center justify-between">
            <div><p className="text-sm font-medium">Show prices publicly</p><p className="text-xs text-muted-foreground">Display product prices on your store</p></div>
            <Controller control={control} name="show_prices_publicly" render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} />} />
          </div>
        </CardContent>
      </Card>

      <Button type="submit" disabled={loading} className="w-full">
        {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
        Save profile
      </Button>
    </form>
  );
}
