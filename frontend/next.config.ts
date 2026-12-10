import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true, // Enables the 'use cache' directive globally
  experimental: {
    serverActions: {
      bodySizeLimit: "20mb",
    },
    instantInsights: {
      validationLevel: "manual-warning", // disable implicit Instant UI validation warnings during development
    },
  },

  // Allow the camera on our own origin only (needed for the liveness check).
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [{ key: "Permissions-Policy", value: "camera=(self)" }],
      },
    ];
  },
};

export default nextConfig;
