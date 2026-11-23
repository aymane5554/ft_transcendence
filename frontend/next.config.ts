import { config } from 'dotenv';
import { resolve } from 'path';
import type { NextConfig } from 'next';

config({ path: resolve(__dirname, '../.env') });

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: '/admin',
        destination: '/admin/users',
        permanent: true
      }
    ]
  }
};

export default nextConfig;
