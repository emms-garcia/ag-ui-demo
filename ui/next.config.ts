import type { NextConfig } from "next";

const apiUrl = process.env.API_URL ?? "http://localhost:8010";

const nextConfig: NextConfig = {
  devIndicators: false,
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
  // The browser calls the API through the webapp, so the API needs no CORS.
  async rewrites() {
    return [{ source: "/api/tasks/:path*", destination: `${apiUrl}/tasks/:path*` }];
  },
};

export default nextConfig;
