import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  const region = process.env.NEXT_PUBLIC_REGION;
  return (
    <Html
      lang="en"
      data-region={region}
      className="h-full scrollbar-track-track scrollbar-thumb-thumb"
    >
      <Head />
      <body className="overflow-hidden font-normal h-full bg-background">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
