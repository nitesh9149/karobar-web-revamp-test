"use client";
import { ThemeProvider } from "@/components/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { GeistSans } from "geist/font/sans";

import "@/styles/globals.css";
import "@/styles/icons.css";

export default function RootLayout({ children }) {
  return (
    <html className="h-full" lang="en">
      <body
        className={`${GeistSans.className} overflow-hidden  font-normal text-text text-base h-full bg-background`}
      >
        <ThemeProvider>
          <TooltipProvider delayDuration={200}>{children}</TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
