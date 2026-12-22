import path from 'path';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Pin the project root (a stray lockfile higher up the tree can confuse inference).
  turbopack: {
    root: path.resolve(__dirname),
  },
};

export default nextConfig;
