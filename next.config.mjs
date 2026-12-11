import { createRequire } from "module";

const require = createRequire(import.meta.url);

/** @type {import('next').NextConfig} */
const nextConfig = {
  // ── Security ───────────────────────────────────────────────
  poweredByHeader: false,

  // ── Images ────────────────────────────────────────────────
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        port: "",
        pathname: "/storage/v1/object/public/**",
      },
    ],
    formats: ["image/webp", "image/avif"],
    minimumCacheTTL: 60 * 60 * 24 * 7,
  },

  // ── Compiler ──────────────────────────────────────────────
  compiler: {
    removeConsole: process.env.NODE_ENV === "production"
      ? { exclude: ["error", "warn"] }
      : false,
  },

  // ── Webpack ───────────────────────────────────────────────
  webpack: (config) => {
    // Pin @supabase/ssr to its CJS build so it works on all platforms.
    try {
      config.resolve.alias["@supabase/ssr"] = require.resolve(
        "@supabase/ssr/dist/main/index.js"
      );
    } catch {
      // fallback: let webpack resolve normally
    }
    return config;
  },
};

export default nextConfig;
