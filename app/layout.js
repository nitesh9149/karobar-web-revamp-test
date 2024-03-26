import NextTopLoader from "nextjs-toploader";
import { GeistSans } from "geist/font/sans";
import { Toaster } from "@/components/toaster";
import "@/styles/globals.css";
import "@/styles/icons.css";
import Providers from "@/components/providers";

export const metadata = {
  title: {
    template: "%s | Karobar",
    default: "Karobar",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      className="h-full scrollbar-track-track scrollbar-thumb-thumb"
      lang="en"
    >
      <body
        className={`${GeistSans.className} overflow-hidden  font-normal h-full bg-background`}
      >
        <NextTopLoader
          color="var(--primary-9)"
          shadow={false}
          showSpinner={false}
        />
        <Providers>{children}</Providers>
        <Toaster />
      </body>
    </html>
  );
}
