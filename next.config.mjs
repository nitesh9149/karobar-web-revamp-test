import { withSentryConfig } from "@sentry/nextjs";
import bundleAnalyzer from "@next/bundle-analyzer";

// Generates an interactive bundle report when ANALYZE=true (via `npm run analyze`).
const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
});
const securityHeaders = [
  {
    key: "X-Frame-Options",
    value: "SAMEORIGIN",
  },
  {
    // 'self' rather than 'none': Safari applies this policy to the blob: PDFs
    // we load into a hidden iframe for printing, so 'none' blocks printing.
    // Other origins still cannot frame the app.
    key: "Content-Security-Policy",
    value: "frame-ancestors 'self'",
  },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["geist"],
  // `compiler.removeConsole` only affects the production build (webpack) and is
  // not supported by Turbopack, so it is gated to production to keep `next dev
  // --turbo` warning-free. Production behaviour is unchanged.
  ...(process.env.NODE_ENV === "production" && {
    compiler: {
      removeConsole: process.env.REMOVE_CONSOLE === "true" ? true : false,
    },
  }),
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
      {
        protocol: "https",
        hostname: "kwentapro.s3.ap-east-1.amazonaws.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "revamp-migration.karobarapp.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "revamp-beta.karobarapp.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "mybisnis.s3.ap-southeast-3.amazonaws.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "sokobook.s3.af-south-1.amazonaws.com",
        pathname: "/**",
      },
    ],
  },
  typescript: {
    ignoreBuildErrors: true,
  },
};
// Sentry Webpack plugin config
const sentryWebpackPluginOptions = {
  // For all available options, see:
  // https://www.npmjs.com/package/@sentry/webpack-plugin#options

  org: "karobar-app",

  project: "karoabr-frontend-revamp",

  // Only print logs for uploading source maps in CI
  silent: !process.env.CI,

  // For all available options, see:
  // https://docs.sentry.io/platforms/javascript/guides/nextjs/manual-setup/

  // Upload a larger set of source maps for prettier stack traces (increases build time)
  widenClientFileUpload: true,

  // Route browser requests to Sentry through a Next.js rewrite to circumvent ad-blockers.
  // This can increase your server load as well as your hosting bill.
  // Note: Check that the configured route will not match with your Next.js middleware, otherwise reporting of client-
  // side errors will fail.
  tunnelRoute: "/monitoring",

  // Automatically tree-shake Sentry logger statements to reduce bundle size
  disableLogger: true,

  // Enables automatic instrumentation of Vercel Cron Monitors. (Does not yet work with App Router route handlers.)
  // See the following for more information:
  // https://docs.sentry.io/product/crons/
  // https://vercel.com/docs/cron-jobs
  automaticVercelMonitors: true,
};

export default withBundleAnalyzer(
  process.env.NODE_ENV === "production"
    ? withSentryConfig(nextConfig, sentryWebpackPluginOptions)
    : nextConfig,
);
