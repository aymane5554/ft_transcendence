import { config } from 'dotenv';
import { resolve } from 'path';
import type { NextConfig } from 'next';

config({ path: resolve(__dirname, '../.env') });

module.exports = {
  allowedDevOrigins: ['e3r2p13', '10.32.75.49'],
}

const nextConfig: NextConfig = {
  /* config options here */
};

export default nextConfig;
