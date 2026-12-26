import type { NextConfig } from "next";

const dev = process.env.NODE_ENV === "development";
if (!process.env.NEXT_PUBLIC_SITE_URL && !dev)
  console.warn("NEXT_PUBLIC_SITE_URL is not set: canonical links, sitemap and social images point to http://localhost:3000.");

// Pages are static files, so there is no fresh nonce per request, and Next.js needs its inline scripts. The site shows no content of visitors.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const config: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  images: { localPatterns: [{ pathname: "/screenshots/**" }, { pathname: "/pieces/**" }], qualities: [75, 85] },
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "Content-Security-Policy", value: csp },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), geolocation=(), microphone=(), browsing-topics=()" },
        ...(dev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=31536000" }]),
      ],
    },
    // The folder name carries the version. Changed files need a new folder.
    { source: "/fonts/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
  ],
};
export default config;
