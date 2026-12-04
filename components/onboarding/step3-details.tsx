"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { OnboardingData } from "@/app/onboarding/page";

interface Props {
  data: Partial<OnboardingData>;
  onNext: (data: Partial<OnboardingData>) => void;
  onBack: () => void;
}

const DAYS = [
  { key: "monday", label: "Monday" },
  { key: "tuesday", label: "Tuesday" },
  { key: "wednesday", label: "Wednesday" },
  { key: "thursday", label: "Thursday" },
  { key: "friday", label: "Friday" },
  { key: "saturday", label: "Saturday" },
  { key: "sunday", label: "Sunday" },
];

const SOCIAL_PLATFORMS = [
  { key: "instagram", label: "Instagram", placeholder: "https://instagram.com/yourbusiness" },
  { key: "facebook", label: "Facebook", placeholder: "https://facebook.com/yourbusiness" },
  { key: "twitter", label: "Twitter / X", placeholder: "https://twitter.com/yourbusiness" },
  { key: "linkedin", label: "LinkedIn", placeholder: "https://linkedin.com/company/yourbusiness" },
];

export function OnboardingStep3({ data, onNext, onBack }: Props) {
  const [website, setWebsite] = useState(data.website || "");
  const [whatsapp, setWhatsapp] = useState(data.whatsappNumber || "");
  const [socialLinks, setSocialLinks] = useState<Record<string, string>>(
    (data.socialLinks as Record<string, string>) || {}
  );
  const [workingHours, setWorkingHours] = useState(
    data.workingHours || {
      monday:    { open: "09:00", close: "18:00", closed: false },
      tuesday:   { open: "09:00", close: "18:00", closed: false },
      wednesday: { open: "09:00", close: "18:00", closed: false },
      thursday:  { open: "09:00", close: "18:00", closed: false },
      friday:    { open: "09:00", close: "18:00", closed: false },
      saturday:  { open: "10:00", close: "16:00", closed: false },
      sunday:    { open: "10:00", close: "14:00", closed: true },
    }
  );

  const updateHours = (day: string, field: string, value: string | boolean) => {
    setWorkingHours((prev) => ({
      ...prev,
      [day]: { ...prev[day as keyof typeof prev], [field]: value },
    }));
  };

  const handleNext = () => {
    onNext({ website, whatsappNumber: whatsapp, socialLinks, workingHours });
  };

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader>
        <CardTitle className="text-2xl">Additional details</CardTitle>
        <CardDescription>Working hours and contact links (all optional)</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Website & WhatsApp */}
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="website">Website URL</Label>
            <Input
              id="website"
              placeholder="https://www.yourbusiness.com"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="whatsapp">WhatsApp number</Label>
            <Input
              id="whatsapp"
              placeholder="+91 98765 43210"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
            />
          </div>
        </div>

        {/* Social links */}
        <div className="space-y-3">
          <Label className="text-sm font-medium">Social media links</Label>
          {SOCIAL_PLATFORMS.map(({ key, label, placeholder }) => (
            <div key={key} className="space-y-1">
              <Label className="text-xs text-muted-foreground">{label}</Label>
              <Input
                placeholder={placeholder}
                value={socialLinks[key] || ""}
                onChange={(e) =>
                  setSocialLinks((s) => ({ ...s, [key]: e.target.value }))
                }
              />
            </div>
          ))}
        </div>

        {/* Working hours */}
        <div className="space-y-3">
          <Label className="flex items-center gap-2 text-sm font-medium">
            <Clock className="h-4 w-4" /> Working hours
          </Label>
          <div className="space-y-2">
            {DAYS.map(({ key, label }) => {
              const day = workingHours[key as keyof typeof workingHours] as {
                open: string;
                close: string;
                closed: boolean;
              };
              return (
                <div key={key} className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2">
                  <span className="w-24 text-sm font-medium text-slate-600">{label}</span>
                  <Switch
                    checked={!day.closed}
                    onCheckedChange={(v) => updateHours(key, "closed", !v)}
                  />
                  {!day.closed ? (
                    <div className="flex items-center gap-2 flex-1">
                      <Input
                        type="time"
                        value={day.open}
                        onChange={(e) => updateHours(key, "open", e.target.value)}
                        className="h-8 text-xs"
                      />
                      <span className="text-xs text-muted-foreground">to</span>
                      <Input
                        type="time"
                        value={day.close}
                        onChange={(e) => updateHours(key, "close", e.target.value)}
                        className="h-8 text-xs"
                      />
                    </div>
                  ) : (
                    <span className="text-xs text-muted-foreground italic">Closed</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex gap-3">
          <Button variant="outline" onClick={onBack} className="flex-1" size="lg">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back
          </Button>
          <Button onClick={handleNext} className="flex-1" size="lg">
            Continue <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
