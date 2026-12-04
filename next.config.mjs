/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  images: { remotePatterns: [{ protocol: 'https', hostname: 'images.unsplash.com' }] },
  serverExternalPackages: ['mongoose', 'mongodb-memory-server'],
};

export default nextConfig;
