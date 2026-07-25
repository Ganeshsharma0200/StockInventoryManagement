import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /**
   * Proxy API requests to FastAPI backend.
   * Frontend calls /api/backend/* → rewrites to FastAPI at localhost:8000/api/v1/*
   * This avoids CORS issues in development.
   */
  async rewrites() {
    return [
      {
        source: "/api/backend/:path*",
        destination: "http://localhost:8000/api/v1/:path*",
      },
    ];
  },

  /** Allow images from S3 and other external sources */
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
    ],
  },
};

export default nextConfig;
