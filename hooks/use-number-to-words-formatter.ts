import { ToWords } from "to-words";
import { useDecimalPlaceFormatter } from "./use-decimal-place-formatter";
import { useCallback } from "react";

const toWords = new ToWords({
  localeCode: "en-IN",
  converterOptions: {
    currency: true,
    ignoreDecimal: false,
    currencyOptions: {
      name: "Rupee",
      plural: "Rupees",
      symbol: "Rupee",
      fractionalUnit: {
        name: "Paisa",
        plural: "Paisa",
        symbol: "Paisa",
      },
    },
  },
});

export function useNumberToWordFormatter() {
  const decimalFormatter = useDecimalPlaceFormatter();

  const formatter = useCallback(
    (value: number) => {
      if (!value || isNaN(value)) return "";
      const formattedNumber = decimalFormatter(parseFloat(String(value)));
      return toWords.convert(formattedNumber);
    },
    [decimalFormatter],
  );

  return formatter;
}
