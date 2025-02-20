import HttpBackend from "i18next-http-backend";
import ChainedBackend from "i18next-chained-backend";
import type { UserConfig } from "next-i18next";
import { REGION } from "./config/region";
import { constructLocaleFromLang } from "./utils";

const config: UserConfig = {
  debug: process.env.NODE_ENV === "development",
  serializeConfig: false,
  defaultNS: "translation",
  i18n: {
    defaultLocale: constructLocaleFromLang(REGION.defaultLanguage),
    locales: REGION.languages.map(constructLocaleFromLang),
  },
  use: typeof window !== "undefined" ? [ChainedBackend] : [],
  backend: {
    backendOptions: [{ expirationTime: 60 * 60 * 1000 }],
    backends: typeof window !== "undefined" ? [HttpBackend] : [],
  },
};

export default config;
