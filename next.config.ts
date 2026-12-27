import path from 'path';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Pin the project root (a stray lockfile higher up the tree can confuse inference).
  turbopack: {
    root: path.resolve(__dirname),
  },
  allowedDevOrigins: ['192.168.1.34', '192.168.1.*', '*.local'],
  async redirects() {
    return [
      { source: '/home', destination: '/', permanent: false },
      { source: '/coaching', destination: '/experts', permanent: false },
      { source: '/library', destination: '/online-wellness', permanent: false },
      { source: '/retreats', destination: '/business', permanent: false },
      { source: '/studio', destination: '/admin', permanent: false },
      { source: '/concierge', destination: '/book', permanent: false },
      { source: '/blog', destination: '/journal', permanent: false },
    ];
  },
};

export default nextConfig;
