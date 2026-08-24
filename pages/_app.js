import { Toaster } from "@/components/toaster";
import { GlobalProviders } from "@/context/global";
import { Fragment } from "react";
import nextI18nextConfig from "../next-i18next.config";
import { appWithTranslation } from "next-i18next";
import { NextSeo } from "@/lib/next-seo";

import * as fonts from "../config/region/fonts";

import "../styles/globals.css";
import "../styles/icons.css";
import { region } from "@/config/region";
import { usePageViewTrack } from "@/hooks/use-page-view-track";
import { useSyncBusinessAcrossTab } from "@/hooks/use-sync-business-across-tab";
import { MaintenanceGate } from "@/components/maintenance-gate";

function MyApp({ Component, pageProps }) {
  const languageCode = pageProps?.fontName;
  let fontClassName = "";

  if (languageCode) {
    fontClassName = fonts[languageCode].className;
  }

  usePageViewTrack();
  useSyncBusinessAcrossTab();

  const getLayout = Component.getLayout ?? ((page) => page);
  return (
    <Fragment>
      <NextSeo
        defaultTitle={region.appName}
        titleTemplate={`%s | ${region.appName}`}
        description={region.appDescription}
      />
      <div className={`h-full ${fontClassName}`}>
        <GlobalProviders>
          <MaintenanceGate>
            {getLayout(<Component {...pageProps} />)}
          </MaintenanceGate>
          <Toaster />
        </GlobalProviders>
      </div>
    </Fragment>
  );
}

export default appWithTranslation(MyApp, nextI18nextConfig);
