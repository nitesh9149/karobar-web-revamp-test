import { useEffect } from "react";
import { ThemeProvider } from "next-themes";
import { useUserStore } from "@/stores/user";
import { ToastProvider } from "@/components/ui/toast";
import { TooltipProvider } from "@/components/ui/tooltip";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 0,
      refetchOnWindowFocus: false,
      throwOnError: (error, query) => {
        return (
          query.state.data === undefined && error?.response?.status === 404
        );
      },
    },
  },
});

export function GlobalProviders({ children }) {
  const populateUser = useUserStore((state) => state.populateUser);

  useEffect(() => {
    populateUser();
  }, [populateUser]);

  return (
    <QueryClientProvider client={queryClient}>
      <ReactQueryDevtools />
      <ThemeProvider
        disableTransitionOnChange
        enableSystem={true}
        themes={["light", "dark", "classic"]}
      >
        <TooltipProvider delayDuration={200}>
          <ToastProvider>
            <GoogleOAuthProvider
              clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}
            >
              {children}
            </GoogleOAuthProvider>
          </ToastProvider>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
