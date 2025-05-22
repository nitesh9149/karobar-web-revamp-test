import { useTranslation } from "next-i18next";

import { constructLocaleFromLang } from "@/utils";
import { Language, region } from "@/config/region";

function useLanguage() {
  const { i18n } = useTranslation();

  const selectedLanguage =
    region.languages.find((language) => {
      return constructLocaleFromLang(language) === i18n.language;
    }) ?? region.defaultLanguage;

  function handleLanguageChange(language: Language) {
    i18n.changeLanguage(constructLocaleFromLang(language));
  }

  return [selectedLanguage, handleLanguageChange] as const;
}

export { useLanguage };
