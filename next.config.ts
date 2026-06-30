import type { NextConfig } from "next";
import path from "path";
import { fileURLToPath } from "url";
import { adminCacheHeaders, getSecurityHeaders } from "./lib/security-headers";

const projectDir = path.dirname(fileURLToPath(import.meta.url));
const securityHeaders = getSecurityHeaders();

const nextConfig: NextConfig = {
  turbopack: {
    root: projectDir,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "dcdn-us.mitiendanube.com",
        pathname: "/stores/**",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
      {
        source: "/admin/:path*",
        headers: adminCacheHeaders,
      },
      {
        source: "/api/admin/:path*",
        headers: adminCacheHeaders,
      },
    ];
  },
};

export default nextConfig;
