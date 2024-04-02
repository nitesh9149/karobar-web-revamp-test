import { GeistSans } from "geist/font/sans";
import { Toaster } from "@/components/toaster";
import { ProgressBar } from "@/components/progress-bar";
import { GlobalProviders } from "@/context/global";
import { getServerSession } from "@/lib/session";

import "@/styles/globals.css";
import "@/styles/icons.css";

export const metadata = {
  title: {
    template: "%s | Karobar",
    default: "Karobar",
  },
};

export default async function RootLayout({ children }) {
  return (
    <html
      className="h-full scrollbar-track-track scrollbar-thumb-thumb"
      lang="en"
    >
      <body
        className={`${GeistSans.className} overflow-hidden  font-normal h-full bg-background`}
      >
        <GlobalProviders>{children}</GlobalProviders>
        <ProgressBar />
        <Toaster />
      </body>
    </html>
  );
}
