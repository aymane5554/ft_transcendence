import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    dangerouslyAllowLocalIP: true,
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '8000',
        pathname: '/file/**',
      },
    ],
  },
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
