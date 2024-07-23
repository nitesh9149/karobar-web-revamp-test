/** @type {import('next').NextConfig} */

const nextConfig = {
  transpilePackages: ["geist"],
  /**
   * Critical: prevents "ESM packages (pdfjs-dist/build/pdf.worker.min.mjs) need to be imported." error
   */

  experimental: {
    esmExternals: "loose",
    webpack: (config) => {
      /**
       * Critical: prevents " ⨯ ./node_modules/canvas/build/Release/canvas.node
       * Module parse failed: Unexpected character '�' (1:0)" error
       */
      config.resolve.alias.canvas = false;

      return config;
    },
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
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
