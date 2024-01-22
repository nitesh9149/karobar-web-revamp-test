import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";
import { Inter } from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export default function RootLayout({ children }) {
  return (
    <html data-theme="light" lang="en">
      <body
        className={`${inter.className} overflow-x-hidden font-normal text-base`}
      >
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
