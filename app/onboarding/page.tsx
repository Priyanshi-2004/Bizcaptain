"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { BizCaptainLogo } from "@/components/brand/bizcaptain-logo";
import { OnboardingStep1 } from "@/components/onboarding/step1-business-info";
import { OnboardingStep2 } from "@/components/onboarding/step2-branding";
import { OnboardingStep3 } from "@/components/onboarding/step3-details";
import { OnboardingStep4 } from "@/components/onboarding/step4-url";
import { Progress } from "@/components/ui/progress";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

export interface OnboardingData {
  businessName: string;
  category: string;
  description: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  country: string;
  logoUrl: string;
  coverUrl: string;
  brandColor: string;
  profileImageUrl: string;
  workingHours: Record<string, { open: string; close: string; closed: boolean }>;
  website: string;
  whatsappNumber: string;
  socialLinks: Record<string, string>;
  slug: string;
}

const STEPS = ["Business Info", "Branding", "Details", "Your URL"];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [checking, setChecking] = useState(true);
  const [data, setData] = useState<Partial<OnboardingData>>({
    country: "India",
    brandColor: "#1264D8",
    workingHours: {
      monday:    { open: "09:00", close: "18:00", closed: false },
      tuesday:   { open: "09:00", close: "18:00", closed: false },
      wednesday: { open: "09:00", close: "18:00", closed: false },
      thursday:  { open: "09:00", close: "18:00", closed: false },
      friday:    { open: "09:00", close: "18:00", closed: false },
      saturday:  { open: "10:00", close: "16:00", closed: false },
      sunday:    { open: "10:00", close: "14:00", closed: true },
    },
    socialLinks: {},
  });

  // Check if user already has a completed business → go straight to dashboard
  useEffect(() => {
    // Safety timeout — if check takes too long, just show the form
    const timeout = setTimeout(() => setChecking(false), 5000);

    const check = async () => {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          clearTimeout(timeout);
          window.location.href = "/login";
          return;
        }

        // Use business_members (works with new RLS) instead of owner_id query
        const { data: membership } = await supabase
          .from("business_members")
          .select("business_id, businesses(id, onboarding_completed)")
          .eq("user_id", user.id)
          .eq("status", "active")
          .eq("role", "owner")
          .maybeSingle() as {
            data: { business_id: string; businesses: { id: string; onboarding_completed: boolean } } | null
          };

        if (membership?.businesses?.onboarding_completed) {
          clearTimeout(timeout);
          window.location.href = "/dashboard";
          return;
        }
      } catch {
        // On any error, just show the form
      }
      clearTimeout(timeout);
      setChecking(false);
    };
    check();

    return () => clearTimeout(timeout);
  }, []);

  const progress = ((step + 1) / STEPS.length) * 100;

  const next = (stepData: Partial<OnboardingData>) => {
    setData((prev) => ({ ...prev, ...stepData }));
    setStep((s) => s + 1);
  };

  const back = () => setStep((s) => s - 1);

  const finish = () => {
    window.location.href = "/dashboard";
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-light-bg flex items-center justify-center">
        <div className="text-muted-foreground text-sm">Loading…</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-light-bg">
      <header className="border-b bg-white px-6 py-4 flex items-center justify-between">
        <Link href="/">
          <BizCaptainLogo size="md" />
        </Link>
        <div className="text-sm text-muted-foreground">
          Step {step + 1} of {STEPS.length}
        </div>
      </header>

      <div className="bg-white border-b px-6 pb-4">
        <Progress value={progress} className="h-1.5" />
        <div className="mt-3 flex gap-6">
          {STEPS.map((s, i) => (
            <span
              key={s}
              className={`text-xs font-medium ${
                i === step ? "text-primary-blue" : i < step ? "text-emerald-600" : "text-muted-foreground"
              }`}
            >
              {i < step ? "✓ " : ""}{s}
            </span>
          ))}
        </div>
      </div>

      <main className="container mx-auto max-w-2xl px-4 py-10">
        {step === 0 && <OnboardingStep1 data={data} onNext={next} />}
        {step === 1 && <OnboardingStep2 data={data} onNext={next} onBack={back} />}
        {step === 2 && <OnboardingStep3 data={data} onNext={next} onBack={back} />}
        {step === 3 && <OnboardingStep4 data={data as OnboardingData} onFinish={finish} onBack={back} />}
      </main>
    </div>
  );
}
