/** @type {import('next').NextConfig} */
export default {
  allowedDevOrigins: ['http://localhost:3000', 'http://localhost:3001', 'https://ai-news-kappa-seven.vercel.app/', 'http://localhost:3002', 'http://localhost:3002'],
  eslint: {
    // Ignore ESLint errors during production builds
    ignoreDuringBuilds: true,
  },
  typescript: {
    // Ignore TypeScript errors during production builds
    ignoreBuildErrors: true,
  },
  webpack: (config, { isServer }) => {
    return config;
  },
};
