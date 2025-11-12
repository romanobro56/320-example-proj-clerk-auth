/** @type {import('next').NextConfig} */
const nextConfig = {
  // Configuration for Next.js
  // Define environment variables available during build and runtime
  env: {
    packageName: 'Bug Bounty',
  },
  // Enable strict mode for React
  reactStrictMode: true,
  // Updated server configuration options
  serverExternalPackages: [],
};

module.exports = nextConfig;