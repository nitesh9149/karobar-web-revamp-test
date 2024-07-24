/** @type {import('next').NextConfig} */

const nextConfig = {
  transpilePackages: ["geist"],
  /**
   * Critical: prevents "ESM packages (pdfjs-dist/build/pdf.worker.min.mjs) need to be imported." error
   */
  experimental: {
    esmExternals: "loose",
  },
  images: {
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
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
