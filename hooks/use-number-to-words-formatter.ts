import { useCallback } from "react";
import numberToWords from "@iyansr/angka-terbilang";
import { useDecimalPlaceFormatter } from "./use-decimal-place-formatter";
import { useUserCountry } from "./use-user-country";
import { useLanguage } from "./use-language";
import { convertNumberToWordsInNepaliSystem } from "nepali-number-system";

export function useNumberToWordFormatter() {
  const [language] = useLanguage();
  const country = useUserCountry();
  const decimalFormatter = useDecimalPlaceFormatter();

  return useCallback(
    (number: number) => {
      if (!number || isNaN(number)) return "";

      const formattedNumber = decimalFormatter(parseFloat(String(number)));

      if (country.name === "Indonesia") {
        return numberToWords(formattedNumber);
      } else if (country.name === "Nepal") {
        return convertNumberToWordsInNepaliSystem(
          formattedNumber,
          language.languageCode === "ne" ? "np" : "en",
        );
      }
    },
    [country.name, decimalFormatter, language.languageCode],
  );
}
