import { Toaster } from "@/components/toaster";
import { GlobalProviders } from "@/context/global";

import { GeistSans } from "geist/font/sans";
import { Fragment, useEffect } from "react";
import { NextSeo } from "next-seo";
import { i18n } from "@/config/i18n";

import "../styles/globals.css";
import "../styles/icons.css";
import NepaliDate from "nepali-date-converter";

function MyApp({ Component, pageProps }) {
  console.log(new NepaliDate().format("MMM"));
  /*
    We also need to support font family for component rendered using portal,
    So on client side we use useEffect to add className on bady tag. 
    Which make's sure that every element rendered within portal inherit's the right font family

    If you want to learn more about why are we doing this. 
    Follow this link: https://github.com/vercel/next.js/issues/44840
  */
  useEffect(() => {
    document.body.classList.add(GeistSans.className);
  }, []);

  const getLayout = Component.getLayout ?? ((page) => page);

  return (
    // Since these page's are SSG. We need to make sure that the fontFamily on static html page
    // and after the react runs sideEffect are same and doesn't cause any flicker issue
    <Fragment>
      <NextSeo defaultTitle="Karobar" titleTemplate="%s | Karobar" />
      <div className={`h-full ${GeistSans.className}`}>
        <GlobalProviders>
          {getLayout(<Component {...pageProps} />)}
          <Toaster />
        </GlobalProviders>
      </div>
    </Fragment>
  );
}

export default MyApp;
