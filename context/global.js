import { ToastProvider } from "@/components/ui/toast";
import { ThemeProvider } from "./theme";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { AuthProvider } from "./auth";
import { CountryProvider } from "./country";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 0,
      networkMode: "always",
      refetchOnWindowFocus: false,
      throwOnError: (error, query) => {
        console.log({ error, query });
        return (
          query.state.data === undefined && error?.response?.status === 404
        );
      },
    },
  },
});

export function GlobalProviders({ children }) {
  return (
    <QueryClientProvider client={queryClient}>
      <ReactQueryDevtools />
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
