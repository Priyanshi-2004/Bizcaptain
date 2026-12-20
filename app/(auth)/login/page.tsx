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

const loginSchema = z.object({
  email:    z.string().email("Please enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});
type LoginForm = z.infer<typeof loginSchema>;

function safeNext(raw: string | null): string {
  if (!raw) return "/onboarding";
  try {
    const decoded = decodeURIComponent(raw);
    if (decoded.startsWith("/") && !decoded.startsWith("//")) return decoded;
  } catch {}
  return "/onboarding";
}

// Inner component that uses useSearchParams — must be wrapped in Suspense
function LoginForm() {
  const searchParams = useSearchParams();
  const nextUrl      = safeNext(searchParams.get("next"));

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading]           = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setLoading(true);
    const supabase = createClient();
    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });
    if (error) {
      toast({ title: "Sign in failed", description: error.message, variant: "destructive" });
      setLoading(false);
      return;
    }
    if (!authData.session) {
      toast({ title: "Sign in failed", description: "No session returned. Please try again.", variant: "destructive" });
      setLoading(false);
      return;
    }
    await new Promise(r => setTimeout(r, 300));
    window.location.replace(nextUrl);
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-text-dark mb-1">Welcome back</h1>
        <p className="text-sm text-muted-foreground">Sign in to your TechYanshi Business Suite account</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="email" className="text-sm font-medium text-text-dark">
            Email address
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            className="h-11 rounded-xl border-slate-200 focus:border-primary-blue focus:ring-primary-blue/20"
            {...register("email")}
          />
          {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password" className="text-sm font-medium text-text-dark">
              Password
            </Label>
            <Link href="/forgot-password" className="text-xs text-primary-blue hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              autoComplete="current-password"
              className="h-11 pr-10 rounded-xl border-slate-200 focus:border-primary-blue focus:ring-primary-blue/20"
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full h-11 rounded-xl bg-primary-blue text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 shadow-sm mt-2"
        >
          {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Signing in…</> : "Sign in"}
        </button>
      </form>

      <p className="text-center text-sm text-muted-foreground mt-6">
        Don&apos;t have an account?{" "}
        <Link
          href={nextUrl !== "/onboarding" ? `/register?next=${encodeURIComponent(nextUrl)}` : "/register"}
          className="text-primary-blue font-medium hover:underline"
        >
          Create one free
        </Link>
      </p>
    </div>
  );
}

// Suspense wrapper required because useSearchParams() opts out of static prerendering
export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="space-y-5 animate-pulse">
        <div className="space-y-2">
          <div className="h-5 w-32 bg-slate-200 rounded" />
          <div className="h-11 bg-slate-200 rounded-xl" />
        </div>
        <div className="space-y-2">
          <div className="h-5 w-24 bg-slate-200 rounded" />
          <div className="h-11 bg-slate-200 rounded-xl" />
        </div>
        <div className="h-11 bg-slate-200 rounded-xl" />
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}
