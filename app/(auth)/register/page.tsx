"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/components/ui/use-toast";

const schema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters"),
  email:    z.string().email("Please enter a valid email"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Must contain at least one uppercase letter")
    .regex(/[0-9]/, "Must contain at least one number"),
  confirmPassword: z.string(),
}).refine(d => d.password === d.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});
type Form = z.infer<typeof schema>;

function safeNext(raw: string | null): string {
  if (!raw) return "/onboarding";
  try {
    const decoded = decodeURIComponent(raw);
    if (decoded.startsWith("/") && !decoded.startsWith("//")) return decoded;
  } catch {}
  return "/onboarding";
}

function RegisterForm() {
  const searchParams = useSearchParams();
  const nextUrl      = safeNext(searchParams.get("next"));

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading]           = useState(false);
  const [emailSent, setEmailSent]       = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<Form>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: Form) => {
    setLoading(true);
    const supabase = createClient();
    const { data: signUpData, error } = await supabase.auth.signUp({
      email:    data.email,
      password: data.password,
      options: {
        data:            { full_name: data.fullName },
        emailRedirectTo: `${window.location.origin}${nextUrl}`,
      },
    });
    if (error) {
      toast({ title: "Registration failed", description: error.message, variant: "destructive" });
      setLoading(false);
      return;
    }
    if (signUpData.session) {
      await new Promise(r => setTimeout(r, 300));
      window.location.replace(nextUrl);
      return;
    }
    setEmailSent(true);
    setLoading(false);
  };

  if (emailSent) {
    return (
      <div className="animate-fade-in text-center space-y-4">
        <div className="h-16 w-16 rounded-full bg-emerald-50 flex items-center justify-center mx-auto text-3xl">✉️</div>
        <h2 className="text-xl font-bold text-text-dark">Check your email</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          We&apos;ve sent a confirmation link to your email. Click it to verify your account and continue.
        </p>
        <Link href="/login" className="text-sm text-primary-blue font-medium hover:underline">
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-text-dark mb-1">Create your account</h1>
        <p className="text-sm text-muted-foreground">Start managing your business smarter today</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-text-dark">Full name</Label>
          <Input placeholder="Rahul Sharma" autoComplete="name"
            className="h-11 rounded-xl border-slate-200" {...register("fullName")} />
          {errors.fullName && <p className="text-xs text-destructive">{errors.fullName.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-text-dark">Email address</Label>
          <Input type="email" placeholder="you@example.com" autoComplete="email"
            className="h-11 rounded-xl border-slate-200" {...register("email")} />
          {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-text-dark">Password</Label>
          <div className="relative">
            <Input type={showPassword ? "text" : "password"}
              placeholder="Min 8 chars, 1 uppercase, 1 number"
              autoComplete="new-password"
              className="h-11 pr-10 rounded-xl border-slate-200"
              {...register("password")} />
            <button type="button" onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-text-dark">Confirm password</Label>
          <Input type="password" placeholder="••••••••" autoComplete="new-password"
            className="h-11 rounded-xl border-slate-200" {...register("confirmPassword")} />
          {errors.confirmPassword && <p className="text-xs text-destructive">{errors.confirmPassword.message}</p>}
        </div>

        <button type="submit" disabled={loading}
          className="w-full h-11 rounded-xl bg-primary-blue text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors flex items-center justify-center gap-2 shadow-sm mt-2">
          {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Creating account…</> : "Create account"}
        </button>
      </form>

      <p className="text-center text-xs text-muted-foreground mt-4">
        By creating an account, you agree to our{" "}
        <a href="#" className="text-primary-blue hover:underline">Terms of Service</a>
        {" "}and{" "}
        <a href="#" className="text-primary-blue hover:underline">Privacy Policy</a>.
      </p>
      <p className="text-center text-sm text-muted-foreground mt-3">
        Already have an account?{" "}
        <Link href={nextUrl !== "/onboarding" ? `/login?next=${encodeURIComponent(nextUrl)}` : "/login"}
          className="text-primary-blue font-medium hover:underline">Sign in</Link>
      </p>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={
      <div className="space-y-4 animate-pulse">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="space-y-1.5">
            <div className="h-4 w-24 bg-slate-200 rounded" />
            <div className="h-11 bg-slate-200 rounded-xl" />
          </div>
        ))}
        <div className="h-11 bg-slate-200 rounded-xl" />
      </div>
    }>
      <RegisterForm />
    </Suspense>
  );
}
