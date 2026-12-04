import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  // ── Security ───────────────────────────────────────────────
  // Remove the "X-Powered-By: Next.js" response header.
  // Prevents fingerprinting the technology stack.
  poweredByHeader: false,

  // ── Images ────────────────────────────────────────────────
  images: {
    // Allow Next.js <Image> to serve images from Supabase Storage.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        port: "",
        pathname: "/storage/v1/object/public/**",
      },
    ],
    // Supported formats — WebP gives best compression for product images.
    formats: ["image/webp", "image/avif"],
    // 7-day browser cache for optimised images.
    minimumCacheTTL: 60 * 60 * 24 * 7,
  },

  // ── Compiler ──────────────────────────────────────────────
  // Remove console.log calls from production builds.
  // console.error and console.warn are preserved for debugging.
  compiler: {
    removeConsole: process.env.NODE_ENV === "production"
      ? { exclude: ["error", "warn"] }
      : false,
  },

  // ── Experimental ─────────────────────────────────────────
  // No experimental flags needed — keeping stable only.

  // ── Webpack ───────────────────────────────────────────────
  webpack: (config) => {
    // Pin @supabase/ssr to its CJS build.
    // Required because @supabase/ssr@0.4.x ships ESM/CJS dual builds
    // and Next.js 14 resolves the ESM entry which is missing on 0.4.x.
    config.resolve.alias["@supabase/ssr"] = path.resolve(
      __dirname,
      "node_modules/@supabase/ssr/dist/main/index.js"
    );
    return config;
  },
};

export default nextConfig;
