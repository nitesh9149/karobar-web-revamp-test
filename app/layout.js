import { ThemeProvider } from "@/components/theme-provider";
import "@/styles/globals.css";
import "@/styles/icons.css";
import { GeistSans } from "geist/font/sans";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${GeistSans.className} overflow-x-hidden font-normal text-text text-base`}
      >
        <ThemeProvider>{children}</ThemeProvider>
        <div className="portal"></div>
      </body>
    </html>
  );
}
