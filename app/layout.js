import "./globals.css";
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${inter.className}`}>
        <h1>This is the root layout</h1>
        <div>{children}</div>
      </body>
    </html>
  );
}
