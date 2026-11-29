import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [{ source: "/api/:path*", destination: "http://localhost:8000/api/:path*" }];
  },
  // Scan uploads are large PDFs. The default proxy limit is 10 MB.
  experimental: { proxyClientMaxBodySize: "200mb" },
};

export default nextConfig;
