import type { NextConfig } from "next";

import { apiUrl } from "./api-url";

const nextConfig: NextConfig = {
  devIndicators: false,
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
  // The browser reaches the API through these routes. The API needs no CORS.
  async rewrites() {
    // /api/tasks gets its own rule. The API would redirect /tasks/ to /tasks.
    return [
      { source: "/api/tasks", destination: `${apiUrl}/tasks` },
      { source: "/api/tasks/:path+", destination: `${apiUrl}/tasks/:path+` },
      // The webapp waits for this to answer while Render wakes the API up.
      { source: "/api/health", destination: `${apiUrl}/agent/health` },
    ];
  },
};

export default nextConfig;
