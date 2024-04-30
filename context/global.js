"use client";

import { ToastProvider } from "@/components/ui/toast";
import { ThemeProvider } from "./theme";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { AuthProvider } from "./auth";
import { CountryProvider } from "./country";
import { LanguageProvider } from "./language";

const queryClient = new QueryClient();

export function GlobalProviders({ children }) {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider delayDuration={200}>
          <ToastProvider>
            <GoogleOAuthProvider
              clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}
            >
              <CountryProvider>
                <LanguageProvider>
                  <AuthProvider>{children}</AuthProvider>
                </LanguageProvider>
              </CountryProvider>
            </GoogleOAuthProvider>
          </ToastProvider>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
