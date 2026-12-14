import type { NextConfig } from "next";

// Report-only in round 1: violations show in the browser console, nothing is blocked.
// 'unsafe-inline' stays because the pages are static (no per-request nonce) and
// Next.js and the JSON-LD blocks use inline scripts.
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.googleadservices.com https://googleads.g.doubleclick.net https://va.vercel-scripts.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://www.googletagmanager.com https://www.google.com https://www.google.nl https://googleads.g.doubleclick.net https://www.googleadservices.com",
  "font-src 'self' data:",
  "media-src 'self'",
  "connect-src 'self' https://hub.populique.com https://api.web3forms.com https://www.googletagmanager.com https://www.google.com https://www.google-analytics.com https://googleads.g.doubleclick.net https://www.googleadservices.com https://va.vercel-scripts.com https://vitals.vercel-insights.com",
  "frame-src 'self' https://www.googletagmanager.com https://td.doubleclick.net",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Content-Security-Policy-Report-Only", value: contentSecurityPolicy },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [60, 75, 90],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
    minimumCacheTTL: 2678400,
  },
  async redirects() {
    return [
      { source: "/playground", destination: "/work", permanent: true },
      { source: "/playground/:path*", destination: "/work", permanent: true },
      // Temporary, so a real favicon.ico can replace it later.
      { source: "/favicon.ico", destination: "/icon.png", permanent: false },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        // Files in /media/ with a version in their name (-v1) can be cached for a year.
        // The app icons there have none and keep the default cache.
        source: "/media/:file(.*-v\\d+[-.].*)",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
