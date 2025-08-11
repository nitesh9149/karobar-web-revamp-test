import { Fragment, useEffect } from "react";
import Cookies from "js-cookie";
import {
  AMOUNT_VISIBILITY_KEY,
  APPLOCK_STATUS,
  BUSINESS_IDX,
  FEATURE_SETTING_KEY,
  PREFERENCES_KEY,
  SIDEBAR_KEY,
  STAFF_ROLES,
  TOKEN_KEY,
  TRANSACTION_SETTINGS_KEY,
} from "@/data/constants";
import mixpanel from "@/lib/mixpanel";
import { useUserStore } from "@/stores/user";
import { useQueryClient } from "@tanstack/react-query";
import { OnboardingFlow } from "@/features/authentication/components/onboarding-flow";

import { NextSeo } from "@/lib/next-seo";
import { GetServerSideProps } from "next";
import { constructLocaleFromLang } from "@/utils";
import { region } from "@/config/region";

import nextI18NextConfig from "@/next-i18next.config";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";

export default function LoginPage() {
  const queryClient = useQueryClient();
  const reset = useUserStore((state) => state.reset);

  useEffect(() => {
    reset();
    Cookies.remove(BUSINESS_IDX);

    const token = Cookies.get(TOKEN_KEY);
    // If there is a token in cookies when we are in login route, then we can make an assumption of cookie being tampered
    // or expired. In such case, call mixpanel.reset for generating a new distinctId and clearing stale tracking info
    if (token) {
      mixpanel.reset();
    }

    Cookies.remove(TOKEN_KEY);
    Cookies.remove(TOKEN_KEY, {
      domain: process.env.NEXT_PUBLIC_COOKIE_DOMAIN,
    });
    Cookies.remove(APPLOCK_STATUS);
    localStorage.removeItem("isMultiusersVideo");
    localStorage.removeItem(SIDEBAR_KEY);
    localStorage.removeItem(PREFERENCES_KEY);
    localStorage.removeItem(AMOUNT_VISIBILITY_KEY);
    localStorage.removeItem(FEATURE_SETTING_KEY);
    localStorage.removeItem(TRANSACTION_SETTINGS_KEY);
    localStorage.removeItem(STAFF_ROLES);
    localStorage.removeItem(APPLOCK_STATUS);

    queryClient.clear();
  }, [queryClient, reset]);

  return (
    <Fragment>
      <NextSeo title="login" />
      <div className="2xl:grid place-items-center relative bg-background md:bg-secondary p-10 px-6 scrollbar-thin h-full overflow-y-auto">
        <OnboardingFlow />
      </div>
    </Fragment>
  );
}

export const getServerSideProps: GetServerSideProps = async (ctx) => {
  const i18next = ctx.req.cookies["i18next"];

  const language =
    region.languages.find(
      (lang) => constructLocaleFromLang(lang) === i18next,
    ) ?? region.defaultLanguage;

  const locale = constructLocaleFromLang(language);

  return {
    props: {
      fontName: language.font,
      ...(await serverSideTranslations(locale, "translation", {
        ...nextI18NextConfig,
        i18n: {
          ...nextI18NextConfig.i18n,
          // we need to override the default locale, Otherwise translation for defaultLocale and currently requested
          // locale both will be inserted. Doing so can lead to large HTML size.
          defaultLocale: locale,
        },
      })),
    },
  };
};
