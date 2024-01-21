import "./globals.css";
import { Inter } from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export default function RootLayout({ children }) {
  return (
    <html data-theme="semi-light" lang="en">
      <body className={`${inter.className} font-normal text-base`}>
        {children}
      </body>
    </html>
  );
}
