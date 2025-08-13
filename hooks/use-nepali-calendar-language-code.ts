import { useLanguage } from "./use-language";

/// This is specific to nepali date converter being installed
export function useNepaliCalendarLanguageCode() {
  const [language] = useLanguage();
  return language.languageCode === "ne" ? "np" : "en";
}
