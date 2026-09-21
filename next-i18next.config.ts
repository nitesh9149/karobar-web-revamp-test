import type { UserConfig } from "next-i18next";
import HttpBackend from "i18next-http-backend";
import LanguageDetector from "i18next-browser-languagedetector";

import { region } from "./config/region";
import { constructLocaleFromLang } from "./utils";
import Cookies from "js-cookie";

const isBrowser = typeof window !== "undefined";
const defaultLocale = constructLocaleFromLang(region.defaultLanguage);

const config: UserConfig = {
  debug: false,
  partialBundledLanguages: true,
  use: isBrowser ? [LanguageDetector, HttpBackend] : [],
  detection: { caches: ["cookie"] },
  defaultNS: "translation",
  fallbackLng: "en-US",
  returnEmptyString: false,
  i18n: {
    defaultLocale: isBrowser
      ? (Cookies.get("i18next") ?? defaultLocale)
      : defaultLocale,
    locales: region.languages.map(constructLocaleFromLang),
  },
};

export default config;
