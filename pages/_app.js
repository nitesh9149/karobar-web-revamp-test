import { Toaster } from "@/components/toaster";
import { GlobalProviders } from "@/context/global";
import { GeistSans } from "geist/font/sans";
import { Fragment, useEffect } from "react";
import nextI18nextConfig from "../next-i18next.config";
import { appWithTranslation } from "next-i18next";

import { NextSeo } from "@/lib/next-seo";

import mixpanel from "@/lib/mixpanel";
import { useRouter } from "next/router";
import { capitalize } from "lodash";

import "../styles/globals.css";
import "../styles/icons.css";
import { region } from "@/config/region";

function MyApp({ Component, pageProps }) {
  const router = useRouter();
  const type = router.query.type;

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

  useEffect(() => {
    if (router.isReady) {
      const route = router.route;
      const segments = route.slice(1).split("/");

      let eventName = "";

      for (const segment of segments) {
        if (segment.split("-").length > 1) {
          for (const word of segment.split("-")) {
            eventName += capitalize(word);
          }
        } else if (/\[.+?\]/.test(segment)) {
          const dynamicSegment = segment.match(/\[(.+?)\]/)[1];

          if (dynamicSegment === "type") {
            const actualValue = type;

            // sales-return is not consistent with other words. The following function
            // will transform it to SalesReturn
            actualValue.split("-").forEach((value) => {
              eventName += capitalize(value);
            });
          } else {
            eventName += "Detail";
          }
        } else {
          eventName += capitalize(segment);
        }
      }
      mixpanel.trackPageView(eventName);
    }
  }, [router.route, router.isReady, type]);

  const getLayout = Component.getLayout ?? ((page) => page);
  return (
    // Since these page's are SSG. We need to make sure that the fontFamily on pre-rendered page
    // and after the react runs sideEffect are same and doesn't cause any flicker issue
    <Fragment>
      <NextSeo
        defaultTitle="Karobar"
        titleTemplate="%s | Karobar"
        description={region.appDescription}
      />
      <div className={`h-full ${GeistSans.className}`}>
        <GlobalProviders>
          {getLayout(<Component {...pageProps} />)}
          <Toaster />
        </GlobalProviders>
      </div>
    </Fragment>
  );
}

export default appWithTranslation(MyApp, nextI18nextConfig);
