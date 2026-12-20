"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle, Loader2, Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { OnboardingData } from "@/app/onboarding/page";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/components/ui/use-toast";

interface Props {
  data: OnboardingData;
  onFinish: () => void;
  onBack: () => void;
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

export function OnboardingStep4({ data, onFinish, onBack }: Props) {
  const [slug, setSlug] = useState(data.slug || slugify(data.businessName || ""));
  const [checking, setChecking] = useState(false);
  const [available, setAvailable] = useState<boolean | null>(null);
  const [saving, setSaving] = useState(false);

  // Check slug availability with debounce
  useEffect(() => {
    if (!slug || slug.length < 3) {
      setAvailable(null);
      return;
    }
    setChecking(true);
    setAvailable(null);
    const timer = setTimeout(async () => {
      try {
        const supabase = createClient();
        const { data: existing, error } = await supabase
          .from("businesses")
          .select("id")
          .eq("slug", slug)
          .maybeSingle();

        if (error) {
          // Network/DB error — don't claim it's available, show neutral state
          // The insert will catch the real conflict if slug is taken
          setAvailable(null);
        } else {
          setAvailable(!existing);
        }
      } catch {
        // On exception also leave as null so the user can still try submitting
        setAvailable(null);
      }
      setChecking(false);
    }, 500);
    return () => clearTimeout(timer);
  }, [slug]);

  const handleFinish = async () => {
    if (!slug || slug.length < 3) return;
    if (available === false) {
      toast({ title: "URL taken", description: "Please choose a different URL.", variant: "destructive" });
      return;
    }
    setSaving(true);

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast({ title: "Session expired", description: "Please log in again.", variant: "destructive" });
      setSaving(false);
      return;
    }

    const businessPayload = {
      owner_id: user.id,
      name: data.businessName,
      slug,
      description: data.description,
      category: data.category,
      email: data.email,
      phone: data.phone,
      address: data.address,
      city: data.city,
      state: data.state,
      country: data.country,
      logo_url: data.logoUrl || null,
      cover_url: data.coverUrl || null,
      profile_image_url: data.profileImageUrl || null,
      brand_color: data.brandColor || "#1264D8",
      website: data.website || null,
      whatsapp_number: data.whatsappNumber || null,
      social_links: data.socialLinks || {},
      working_hours: data.workingHours || {},
      status: "active" as const,
      onboarding_completed: true,
      is_published: true,
    };

    const { data: inserted, error } = await supabase
      .from("businesses")
      .insert(businessPayload)
      .select()
      .single();

    if (error) {
      // If duplicate slug — business was already saved (previous attempt succeeded)
      // just redirect to dashboard
      if (error.code === "23505") {
        toast({ title: "Business already created!", description: "Taking you to your dashboard…" });
        setTimeout(() => { window.location.href = "/dashboard"; }, 1000);
        return;
      }
      toast({
        title: "Could not save business",
        description: error.message,
        variant: "destructive",
      });
      setSaving(false);
      return;
    }

    // Manually insert owner membership in case DB trigger hasn't been applied yet
    if (inserted?.id) {
      await supabase.from("business_members").upsert({
        business_id: inserted.id,
        user_id: user.id,
        role: "owner",
        status: "active",
      }, { onConflict: "business_id,user_id", ignoreDuplicates: true });
    }

    toast({ title: "Business created!", description: "Welcome to TechYanshi Business Suite 🎉" });
    // Use hard redirect so session cookies are sent fresh to the server
    window.location.href = "/dashboard";
  };

  const slugInput = slug;

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader>
        <CardTitle className="text-2xl">Choose your business URL</CardTitle>
        <CardDescription>
          This is the public link customers will use to find your business
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="slug">Your business URL</Label>
          <div className="flex items-center rounded-lg border border-input bg-background overflow-hidden focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
            <span className="px-3 py-2 bg-muted text-muted-foreground text-sm border-r border-input whitespace-nowrap">
              techyanshi.in/store/
            </span>
            <Input
              id="slug"
              value={slugInput}
              onChange={(e) => setSlug(slugify(e.target.value))}
              className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 rounded-none"
              placeholder="your-business-name"
            />
          </div>

          <div className="flex items-center gap-2 text-xs mt-1">
            {checking && (
              <><Loader2 className="h-3 w-3 animate-spin text-muted-foreground" /><span className="text-muted-foreground">Checking availability…</span></>
            )}
            {!checking && available === true && (
              <><CheckCircle className="h-3 w-3 text-emerald-600" /><span className="text-emerald-600">Available!</span></>
            )}
            {!checking && available === false && (
              <><span className="text-destructive">⚠ This URL is already taken. Try another.</span></>
            )}
            {!checking && available === null && slug.length >= 3 && (
              <span className="text-muted-foreground">Could not check availability — you can still try to continue.</span>
            )}
          </div>
        </div>

        {/* Preview card */}
        <div className="rounded-xl border border-blue-100 bg-light-bg p-4">
          <p className="text-xs text-muted-foreground mb-1">Your public profile will be at:</p>
          <p className="text-sm font-medium text-primary-blue break-all">
            techyanshi.in/store/{slug || "your-business-name"}
          </p>
        </div>

        <div className="flex gap-3">
          <Button variant="outline" onClick={onBack} className="flex-1" size="lg" disabled={saving}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Back
          </Button>
          <Button
            onClick={handleFinish}
            className="flex-1"
            size="lg"
            disabled={saving || available === false || !slug || slug.length < 3}
          >
            {saving ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving…</>
            ) : (
              <><Rocket className="mr-2 h-4 w-4" /> Launch my business</>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
