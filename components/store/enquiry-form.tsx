"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Send, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createClient } from "@/lib/supabase/client";
import type { Product } from "@/types/database";

const schema = z.object({
  customer_name:  z.string().min(2, "Name must be at least 2 characters"),
  customer_phone: z.string().min(10, "Please enter a valid phone number"),
  customer_email: z.string().email("Please enter a valid email").optional().or(z.literal("")),
  product_id:     z.string().optional(),
  message:        z.string().min(10, "Message must be at least 10 characters"),
  // honeypot — bots fill this in; humans never see it
  _honey:         z.string().max(0, "Bot detected").optional(),
});
type Form = z.infer<typeof schema>;

export function EnquiryForm({ businessId, products }: { businessId: string; products: Product[] }) {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading]     = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const { register, handleSubmit, control, formState: { errors } } = useForm<Form>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: Form) => {
    // Honeypot check — if the hidden field is filled, silently succeed (don't tell the bot)
    if (data._honey && data._honey.length > 0) {
      setSubmitted(true);
      return;
    }

    setLoading(true);
    setSubmitError(null);

    const supabase = createClient();
    const selectedProduct = products.find((p) => p.id === data.product_id);

    const { error } = await supabase.from("enquiries").insert({
      business_id:    businessId,
      customer_name:  data.customer_name.trim(),
      customer_phone: data.customer_phone.trim(),
      customer_email: data.customer_email?.trim() || null,
      product_id:     data.product_id || null,
      product_name:   selectedProduct?.name || null,
      message:        data.message.trim(),
      status:         "new",
      source:         "store",
    });

    setLoading(false);

    if (error) {
      // Show a helpful error rather than failing silently
      setSubmitError(
        error.code === "42501"
          ? "This business is not currently accepting enquiries."
          : "Something went wrong. Please try again or contact the business directly."
      );
      return;
    }

    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center gap-3 py-6 text-center">
        <CheckCircle className="h-10 w-10 text-emerald-500" />
        <p className="font-semibold text-sm">Enquiry sent!</p>
        <p className="text-xs text-muted-foreground">The business will get back to you soon.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3" noValidate>
      {/* Error banner */}
      {submitError && (
        <div className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 p-3">
          <AlertCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
          <p className="text-xs text-red-700">{submitError}</p>
        </div>
      )}

      {/* Honeypot — hidden from real users via CSS, not display:none (some bots skip display:none) */}
      <div style={{ position: "absolute", left: "-9999px", top: "-9999px" }} aria-hidden="true" tabIndex={-1}>
        <label htmlFor="enquiry_website">Website</label>
        <input
          id="enquiry_website"
          type="text"
          autoComplete="off"
          tabIndex={-1}
          {...register("_honey")}
        />
      </div>

      <div className="space-y-1">
        <Label className="text-xs font-medium">Your name *</Label>
        <Input
          placeholder="Rahul Sharma"
          className="h-9 text-sm"
          autoComplete="name"
          {...register("customer_name")}
        />
        {errors.customer_name && (
          <p className="text-xs text-destructive">{errors.customer_name.message}</p>
        )}
      </div>

      <div className="space-y-1">
        <Label className="text-xs font-medium">Phone *</Label>
        <Input
          placeholder="+91 98765 43210"
          className="h-9 text-sm"
          type="tel"
          autoComplete="tel"
          {...register("customer_phone")}
        />
        {errors.customer_phone && (
          <p className="text-xs text-destructive">{errors.customer_phone.message}</p>
        )}
      </div>

      <div className="space-y-1">
        <Label className="text-xs font-medium">Email (optional)</Label>
        <Input
          placeholder="you@email.com"
          className="h-9 text-sm"
          type="email"
          autoComplete="email"
          {...register("customer_email")}
        />
        {errors.customer_email && (
          <p className="text-xs text-destructive">{errors.customer_email.message}</p>
        )}
      </div>

      {products.length > 0 && (
        <div className="space-y-1">
          <Label className="text-xs font-medium">Product / Service</Label>
          <Controller
            control={control}
            name="product_id"
            render={({ field }) => (
              <Select onValueChange={field.onChange}>
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue placeholder="Select (optional)" />
                </SelectTrigger>
                <SelectContent>
                  {products.map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
      )}

      <div className="space-y-1">
        <Label className="text-xs font-medium">Message *</Label>
        <Textarea
          placeholder="What would you like to know?"
          rows={3}
          className="text-sm resize-none"
          {...register("message")}
        />
        {errors.message && (
          <p className="text-xs text-destructive">{errors.message.message}</p>
        )}
      </div>

      <Button type="submit" size="sm" className="w-full" disabled={loading}>
        {loading
          ? <><Loader2 className="h-3.5 w-3.5 animate-spin mr-2" />Sending…</>
          : <><Send className="h-3.5 w-3.5 mr-2" />Send enquiry</>
        }
      </Button>
    </form>
  );
}
