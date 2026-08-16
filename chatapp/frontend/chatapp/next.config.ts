import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  async rewrites() {
    return [
      {
        source: '/register',
        destination: '/register.html',
      },
      {
        source: '/login',
        destination: '/login.html',
      },
    ];
  },
};

export default nextConfig;
