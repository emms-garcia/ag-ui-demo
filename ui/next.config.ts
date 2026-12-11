import type { NextConfig } from "next";

const apiUrl = (process.env.API_URL ?? "http://localhost:8010").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  devIndicators: false,
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
  // The browser calls the API through the webapp, so the API needs no CORS.
  async rewrites() {
    // Two rules, so /api/tasks reaches /tasks without the trailing slash the API would redirect.
    return [
      { source: "/api/tasks", destination: `${apiUrl}/tasks` },
      { source: "/api/tasks/:path+", destination: `${apiUrl}/tasks/:path+` },
    ];
  },
};

export default nextConfig;
