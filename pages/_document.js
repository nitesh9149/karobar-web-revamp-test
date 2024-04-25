import { GeistSans } from "geist/font/sans";
import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html
      lang="en"
      className={`${GeistSans.className} h-full scrollbar-track-track scrollbar-thumb-thumb`}
    >
      <Head />
      <body className="overflow-hidden font-normal h-full bg-background">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
