"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import type { OnboardingData } from "@/app/onboarding/page";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/components/ui/use-toast";

interface Props {
  data: Partial<OnboardingData>;
  onNext: (data: Partial<OnboardingData>) => void;
  onBack: () => void;
}

const BRAND_COLORS = ["#1264D8", "#071B49", "#168BFF", "#0F766E", "#9F1239", "#7C3AED", "#B45309"];

function ImageUploadField({
  label,
  onUploaded,
  currentUrl,
  aspect = "square",
}: {
  label: string;
  onUploaded: (url: string) => void;
  currentUrl?: string;
  aspect?: "square" | "wide";
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(currentUrl || "");

  const handleFile = async (file: File) => {
    if (file.size > 2 * 1024 * 1024) {
      toast({ title: "File too large", description: "Please upload an image under 2MB", variant: "destructive" });
      return;
    }
    setUploading(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const ext = file.name.split(".").pop();
    const path = `${user.id}/${Date.now()}.${ext}`;
    const { error } = await supabase.storage
      .from("business-assets")
      .upload(path, file, { cacheControl: "3600", upsert: false });
    if (error) {
      toast({ title: "Upload failed", description: error.message, variant: "destructive" });
      setUploading(false);
      return;
    }
    const { data: { publicUrl } } = supabase.storage.from("business-assets").getPublicUrl(path);
    setPreview(publicUrl);
    onUploaded(publicUrl);
    setUploading(false);
  };

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div
        className={`relative flex cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-blue-200 bg-blue-50/50 hover:border-primary-blue hover:bg-blue-50 transition-colors ${
          aspect === "wide" ? "h-32" : "h-32"
        }`}
        onClick={() => inputRef.current?.click()}
      >
        {preview ? (
          <img src={preview} alt={label} className="h-full w-full rounded-xl object-cover" />
        ) : uploading ? (
          <Loader2 className="h-6 w-6 animate-spin text-primary-blue" />
        ) : (
          <div className="flex flex-col items-center gap-1 text-primary-blue">
            <ImagePlus className="h-6 w-6" />
            <span className="text-xs font-medium">Click to upload</span>
            <span className="text-[10px] text-muted-foreground">PNG/JPG up to 2MB</span>
          </div>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        />
      </div>
    </div>
  );
}

export function OnboardingStep2({ data, onNext, onBack }: Props) {
  const [branding, setBranding] = useState({
    logoUrl: data.logoUrl || "",
    coverUrl: data.coverUrl || "",
    profileImageUrl: data.profileImageUrl || "",
    brandColor: data.brandColor || "#1264D8",
  });

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader>
        <CardTitle className="text-2xl">Brand your business</CardTitle>
        <CardDescription>Add a logo, cover image, and brand color (all optional, but recommended)</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <ImageUploadField
          label="Business logo"
          currentUrl={branding.logoUrl}
          onUploaded={(url) => setBranding((b) => ({ ...b, logoUrl: url }))}
        />
        <ImageUploadField
          label="Cover image"
          aspect="wide"
          currentUrl={branding.coverUrl}
          onUploaded={(url) => setBranding((b) => ({ ...b, coverUrl: url }))}
        />
        <ImageUploadField
          label="Profile image (optional)"
          currentUrl={branding.profileImageUrl}
          onUploaded={(url) => setBranding((b) => ({ ...b, profileImageUrl: url }))}
        />

        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <Palette className="h-4 w-4" /> Brand color
          </Label>
          <div className="flex flex-wrap gap-3">
            {BRAND_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setBranding((b) => ({ ...b, brandColor: c }))}
                className={`h-9 w-9 rounded-full border-2 transition-transform hover:scale-110 ${
                  branding.brandColor === c ? "border-navy scale-110" : "border-transparent"
                }`}
                style={{ backgroundColor: c }}
                aria-label={`Select brand color ${c}`}
              />
            ))}
            <Input
              type="color"
              value={branding.brandColor}
              onChange={(e) => setBranding((b) => ({ ...b, brandColor: e.target.value }))}
              className="h-9 w-12 p-1 cursor-pointer"
            />
          </div>
        </div>

        <div className="flex gap-3">
          <Button variant="outline" onClick={onBack} className="flex-1" size="lg">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back
          </Button>
          <Button onClick={() => onNext(branding)} className="flex-1" size="lg">
            Continue <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
