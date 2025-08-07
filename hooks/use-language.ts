import { useEffect } from "react";
import { constructLocaleFromLang } from "@/utils";
import { Language, region } from "@/config/region";
import { useTranslation } from "@/lib/next-i18next";
import * as fonts from "../config/region/fonts";

function useLanguage() {
  const { i18n } = useTranslation();

  const selectedLanguage =
    region.languages.find((language) => {
      return constructLocaleFromLang(language) === i18n.language;
    }) ?? region.defaultLanguage;

  function handleLanguageChange(language: Language) {
    i18n.changeLanguage(constructLocaleFromLang(language));
  }

  useEffect(() => {
    const appliedFontClassName = Array.from(document.body.classList).find(
      (className) => className.includes("className"),
    );

    if (appliedFontClassName) {
      document.body.classList.remove(appliedFontClassName);
    }

    document.body.classList.add(fonts[selectedLanguage.font].className);
  }, [selectedLanguage]);

  return [selectedLanguage, handleLanguageChange] as const;
}

export { useLanguage };
