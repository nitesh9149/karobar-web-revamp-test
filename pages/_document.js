import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html
      lang="en"
      className="h-full scrollbar-track-track scrollbar-thumb-thumb"
    >
      <Head>
        <link
          rel="manifest"
          href={`/region/${process.env.NEXT_PUBLIC_REGION}/manifest.json`}
        />
        <link rel="icon" type="image/png" href="/img/favicon.png" />
      </Head>
      <body className="overflow-hidden font-normal h-full bg-background !pointer-events-auto">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
