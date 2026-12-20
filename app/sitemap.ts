import { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://techyanshi.in";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // ── Static public pages ──────────────────────────────────
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1.0,
    },
    // Note: auth, dashboard, admin and onboarding routes are
    // intentionally excluded — they are blocked in robots.txt
    // and must never appear in the sitemap.
  ];

  // ── Published business store pages ───────────────────────
  // Only include businesses that are:
  //  - published (is_published = true)
  //  - active status
  //  - onboarding completed
  // We never expose unpublished, suspended or incomplete businesses.
  let storeRoutes: MetadataRoute.Sitemap = [];

  try {
    const supabase = createClient();
    const { data: businesses } = await supabase
      .from("businesses")
      .select("slug, updated_at")
      .eq("is_published", true)
      .eq("status", "active")
      .eq("onboarding_completed", true)
      .order("updated_at", { ascending: false })
      // Limit to 1000 entries — well within sitemap spec (50k max).
      // Pagination can be added later if the directory grows large.
      .limit(1000);

    storeRoutes = (businesses ?? []).map((b) => ({
      url: `${BASE_URL}/store/${b.slug}`,
      lastModified: b.updated_at ? new Date(b.updated_at) : new Date(),
      changeFrequency: "daily" as const,
      priority: 0.8,
    }));
  } catch {
    // If the database is unreachable during build (e.g. CI without DB access),
    // fall back to static routes only. Never let a DB error break the build.
    storeRoutes = [];
  }

  return [...staticRoutes, ...storeRoutes];
}
