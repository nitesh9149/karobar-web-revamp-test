"use client";

import { ThemeProvider } from "@/components/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ToastProvider } from "@/components/ui/toast";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "@/context/auth";

import NextTopLoader from "nextjs-toploader";
import { GeistSans } from "geist/font/sans";
import { Toaster } from "@/components/toaster";
import "@/styles/globals.css";
import "@/styles/icons.css";

const queryClient = new QueryClient();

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
        <QueryClientProvider client={queryClient}>
          <ThemeProvider>
            <TooltipProvider delayDuration={200}>
              <ToastProvider>
                <AuthProvider>{children}</AuthProvider>
              </ToastProvider>
            </TooltipProvider>
          </ThemeProvider>
        </QueryClientProvider>

        <Toaster />
      </body>
    </html>
  );
}
