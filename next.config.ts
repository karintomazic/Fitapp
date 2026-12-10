import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// Content Security Policy: the browser only loads scripts, styles, images and
// fonts from this site. 'unsafe-inline' is needed for the scripts Next.js and
// the dark mode script put inside the page. The dev server also needs eval
// and a websocket for hot reload.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self'${isDev ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  // no other site may show Fitapp inside a frame (older browsers)
  { key: "X-Frame-Options", value: "DENY" },
  // the browser must trust the file types the server sends
  { key: "X-Content-Type-Options", value: "nosniff" },
  // other sites only see the domain a visitor came from, not the page
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Fitapp never needs these
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  // always use https, for a year
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
];

const nextConfig: NextConfig = {
  // don't tell visitors which framework runs the site
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
