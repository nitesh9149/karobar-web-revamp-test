import { ThemeProvider } from "@/components/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { GeistSans } from "geist/font/sans";

import "@/styles/globals.css";
import "@/styles/icons.css";

export default function RootLayout({ children }) {
  return (
    <html className="h-full" lang="en">
      <body
        className={`${GeistSans.className}  font-normal text-text text-base h-full`}
      >
        <TooltipProvider delayDuration={200}>
          <ThemeProvider>{children}</ThemeProvider>
        </TooltipProvider>
      </body>
    </html>
  );
}
