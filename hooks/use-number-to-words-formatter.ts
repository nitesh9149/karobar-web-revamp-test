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
        if (language.languageCode === "en") {
          const words = new ToWords({ localeCode: "en-US" }).convert(
            formattedNumber,
            {
              currency: true,
              currencyOptions: {
                name: "Rupiah",
                plural: "Rupiah",
                singular: "Rupiah",
                symbol: "Rp",
                fractionalUnit: {
                  name: "Sen",
                  singular: "Sen",
                  plural: "Sen",
                  symbol: "",
                },
              },
            },
          );

          return removeTrailingOnly(words);
        } else {
          return numberToRupiahWords(formattedNumber);
        }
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
      } else if (country.name === "Philippines") {
        return new ToWords({ localeCode: "en-PH" }).convert(formattedNumber, {
          currency: true,
          currencyOptions: {
            name: "Peso",
            plural: "Pesos",
            singular: "Peso",
            symbol: "₱",
            fractionalUnit: {
              name: "Centavo",
              singular: "Centavo",
              plural: "Centavos",
              symbol: "",
            },
          },
        });
      } else if (country.name === "Nigeria") {
        return new ToWords({ localeCode: "en-NG" }).convert(formattedNumber, {
          currency: true,
          currencyOptions: {
            name: "Naira",
            plural: "Nairas",
            singular: "Naira",
            symbol: "₦",
            fractionalUnit: {
              name: "Kobo",
              singular: "Kobo",
              plural: "Kobos",
              symbol: "",
            },
          },
        });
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

function removeTrailingOnly(value: string) {
  return value.replace(/\s*only$/i, "");
}

function numberToRupiahWords(value, decimalDigits = 2) {
  if (value === null || value === undefined || value === "") return "";

  const num = Number(value);
  if (isNaN(num)) return "";

  const [integerPart, decimalPart] = num.toFixed(decimalDigits).split(".");

  let words = numberToWords(Number(integerPart)).trim() + " rupiah";

  if (decimalPart && Number(decimalPart) !== 0) {
    const senWords = numberToWords(Number(decimalPart)).trim();
    words += " dan " + senWords + " sen";
  }

  return words;
}
