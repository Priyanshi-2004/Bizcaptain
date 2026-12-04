import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database";

const PUBLIC_ROUTES = ["/login", "/register", "/forgot-password", "/reset-password", "/verify-email"];
const AUTH_ONLY_ROUTES = ["/onboarding", "/invite"];

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll(); },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => supabaseResponse.cookies.set(name, value, options));
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();
  const pathname = request.nextUrl.pathname;

  const isPublicRoute    = PUBLIC_ROUTES.some((r) => pathname.startsWith(r));
  const isAuthOnlyRoute  = AUTH_ONLY_ROUTES.some((r) => pathname.startsWith(r));
  const isStore          = pathname.startsWith("/store");
  const isAdmin          = pathname.startsWith("/admin");
  const isLanding        = pathname === "/";

  const redirectTo = (path: string, search = "") => {
    const url = request.nextUrl.clone();
    url.pathname = path;
    url.search = search;
    const res = NextResponse.redirect(url);
    supabaseResponse.cookies.getAll().forEach((c) => res.cookies.set(c.name, c.value));
    return res;
  };

  // Not logged in + protected route → login
  if (!user && !isPublicRoute && !isAuthOnlyRoute && !isStore && !isLanding) {
    return redirectTo("/login", "?redirected=session");
  }

  // Not logged in + auth-only routes → login
  if (!user && isAuthOnlyRoute) {
    return redirectTo("/login", "?redirected=session");
  }

  // Logged in + login/register → dashboard (admin can still be redirected here)
  if (user && isPublicRoute) {
    return redirectTo("/dashboard");
  }

  // Admin routes: session check is enough here; actual admin check is in layout.tsx
  // (layout uses service client to verify platform_admins table)

  return supabaseResponse;
}
