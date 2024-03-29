import { GeistSans } from "geist/font/sans";
import { Toaster } from "@/components/toaster";
import "@/styles/globals.css";
import "@/styles/icons.css";
import Providers from "@/components/providers";
import { ProgressBar } from "@/components/progress-bar";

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
        <ProgressBar />

        <Providers>{children}</Providers>
        <Toaster />
      </body>
    </html>
  );
}
