import { useCallback } from "react";
import numberToWords from "@iyansr/angka-terbilang";
import { useDecimalPlaceFormatter } from "./use-decimal-place-formatter";
import { useUserCountry } from "./use-user-country";
import { useLanguage } from "./use-language";
import { convertNumberToWordsInNepaliSystem } from "nepali-number-system";
import { ToWords } from "to-words";
import { toBengaliWord } from "bengali-number";
import { useTranslation } from "@/lib/next-i18next";

// TODO: use a generic number to words library
export function useNumberToWordFormatter() {
  const { t } = useTranslation();
  const [language] = useLanguage();
  const country = useUserCountry();
  const decimalFormatter = useDecimalPlaceFormatter();

  return useCallback(
    (number: number) => {
      if (!number || isNaN(number)) return "";

      const formattedNumber = decimalFormatter(parseFloat(String(number)));

      if (country.name === "Indonesia") {
        return numberToWords(formattedNumber);
      } else if (country.name === "Bangladesh") {
        if (language.languageCode === "en") {
          return new ToWords({ localeCode: "en-BD" }).convert(formattedNumber, {
            currency: true,
            currencyOptions: {
              name: "Taka",
              plural: "Taka",
              singular: "Taka",
              symbol: "৳",
              fractionalUnit: {
                name: "Poisha",
                singular: "Poisha",
                plural: "Poisha",
                symbol: "",
              },
            },
          });
        } else {
          return toBengaliWord(formattedNumber);
        }
      } else if (country.name === "Nepal") {
        // replace it with another lib which supports this or leave it as it is.
        return (
          convertNumberToWordsInNepaliSystem(
            formattedNumber,
            language.languageCode === "ne" ? "np" : "en",
          ) + ` ${t("only")}`
        );
      }
    },
    [country.name, decimalFormatter, language.languageCode, t],
  );
}
