import { useEffect } from "react";
import { ThemeProvider } from "next-themes";
import { useUserStore } from "@/stores/user";
import { ToastProvider } from "@/components/ui/toast";
import { TooltipProvider } from "@/components/ui/tooltip";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { toast } from "@/hooks/use-toast";
import { ThermalPrintProvider } from "./thermal-print-context";

const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error) => {
      if (error?.response?.status === 403) {
        // For running it after per hook based onError callback
        setTimeout(() => {
          toast({
            intent: "destructiveOutline",
            title:
              error?.response?.data?.detail ??
              "Seem's like you no longer have permission to perform this action",
          });
        });
      }
    },
  }),
  mutationCache: new MutationCache({
    onError: (error) => {
      if (error?.response?.status === 403) {
        // For running it after per hook based onError callback
        setTimeout(() => {
          toast({
            intent: "destructiveOutline",
            title:
              error?.response?.data?.detail ??
              "Seem's like you no longer have permission to perform this action",
          });
        });
      }
    },
  }),

  defaultOptions: {
    queries: {
      retry: 0,
      refetchOnWindowFocus: false,
      throwOnError: (error, query) => {
        const status = error?.response?.status;

        // Any 5xx (500, 502, 503 during a deploy, 504) goes to the error
        // boundary, which renders the under maintenance screen.
        return (
          (query.state.data === undefined && status === 404) || status >= 500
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
        <ThermalPrintProvider>
          <TooltipProvider delayDuration={200}>
            <ToastProvider>
              <GoogleOAuthProvider
                clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}
              >
                {children}
              </GoogleOAuthProvider>
            </ToastProvider>
          </TooltipProvider>
        </ThermalPrintProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
