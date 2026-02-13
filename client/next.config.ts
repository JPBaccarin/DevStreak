import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@react-pdf/renderer"],
  experimental: {
    optimizePackageImports: [
      "@remixicon/react",
      "@hello-pangea/dnd",
      "date-fns",
      "clsx",
      "tailwind-merge",
    ],
  },
};

export default nextConfig;
