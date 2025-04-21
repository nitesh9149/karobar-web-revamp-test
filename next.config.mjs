/** @type {import('next').NextConfig} */

const securityHeaders = [
  {
    key: "X-Frame-Options",
    value: "DENY",
  },
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'none'",
  },
];

const nextConfig = {
  transpilePackages: ["geist"],
  async headers() {
    return [
      {
        source: "/(.*)", // Apply to all routes
        headers: securityHeaders,
      },
    ];
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "media.revamp-beta.karobarapp.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "media.revamp-beta.karobarapp.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "karobarproduction.s3.amazonaws.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "media.revamp-beta.karobarapp.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "karobar-test.s3.amazonaws.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
    ],
  },
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
