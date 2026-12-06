/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    unoptimized: true, // ensures optimal local file display without external remote patterns
  },
  experimental: {
    cpus: 1,
    webpackBuildWorker: false,
    optimizePackageImports: ['lucide-react', 'framer-motion'],
  },
};

export default nextConfig;
