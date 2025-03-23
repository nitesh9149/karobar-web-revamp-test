import { REGION } from "@/config/region";
import { useTranslation } from "react-i18next";

function useLanguage() {
  const { i18n } = useTranslation();

  const selectedLanguage =
    REGION.languages.find(
      (language) => language.languageCode === i18n.resolvedLanguage,
    ) ?? REGION.defaultLanguage;

  function handleLanguageChange(language: string) {
    i18n.changeLanguage(language);
  }

  return [selectedLanguage, handleLanguageChange] as const;
}

export { useLanguage };
