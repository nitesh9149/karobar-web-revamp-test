import { GeistSans } from "geist/font/sans";
import { Toaster } from "@/components/toaster";
import { GlobalProviders } from "@/context/global";

import "../styles/globals.css";
import "../styles/icons.css";
import { useEffect } from "react";

export default function MyApp({ Component, pageProps }) {
  const getLayout = Component.getLayout ?? ((page) => page);

  useEffect(() => {
    document.body.classList.add(GeistSans.className);
  }, []);

  return (
    <GlobalProviders>
      {getLayout(<Component {...pageProps} />)}
      <Toaster />
    </GlobalProviders>
  );
}
