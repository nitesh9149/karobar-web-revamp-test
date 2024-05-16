import { ToastProvider } from "@/components/ui/toast";
import { ThemeProvider } from "./theme";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { AuthProvider } from "./auth";
import { CountryProvider } from "./country";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

const queryClient = new QueryClient();

export function GlobalProviders({ children }) {
  return (
    <QueryClientProvider client={queryClient}>
<<<<<<< HEAD
      {/* <ReactQueryDevtools initialIsOpen={false} /> */}
=======
      <ReactQueryDevtools buttonPosition="bottom-left" initialIsOpen={false} />
>>>>>>> 189d7a7ebc0d9bb60331861c7e9e7e52f147e589
      <ThemeProvider>
        <TooltipProvider delayDuration={200}>
          <ToastProvider>
            <GoogleOAuthProvider
              clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}
            >
              <CountryProvider>
                <AuthProvider>{children}</AuthProvider>
              </CountryProvider>
            </GoogleOAuthProvider>
          </ToastProvider>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
