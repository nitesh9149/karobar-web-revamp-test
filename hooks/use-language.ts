import Cookies from "js-cookie";
import { Language, region } from "@/config/region";
import { constructLocaleFromLang } from "@/utils";
import { useTranslation } from "next-i18next";

function useLanguage() {
  const { i18n } = useTranslation();

  const selectedLanguage =
    region.languages.find(
      (language) => constructLocaleFromLang(language) === i18n.resolvedLanguage,
    ) ?? region.defaultLanguage;

  function handleLanguageChange(
    language: Language,
    options: { persist?: boolean } = { persist: true },
  ) {
    const locale = constructLocaleFromLang(language);
    if (options.persist) {
      Cookies.set("locale", locale, { expires: 30 });
    }
    i18n.changeLanguage(locale);
  }

  return [selectedLanguage, handleLanguageChange] as const;
}

export { useLanguage };
