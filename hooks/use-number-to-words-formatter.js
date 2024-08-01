import { numberFormats } from "@/config/region";
import { ToWords } from "to-words";
import { useDecimalPlaceFormatter } from "./use-decimal-place-formatter";
import { useUserStore } from "@/stores/user";

export function useNumberToWordFormatter() {
  const numberFormat = useUserStore((state) => state.preferences.numberFormat);

  const isIndianFormat = numberFormat === numberFormats.indian;

  const toWords = new ToWords({
    localeCode: isIndianFormat ? "en-IN" : "en-US",
    converterOptions: {
      currency: true,
      ignoreDecimal: false,
      currencyOptions: isIndianFormat
        ? {
            name: "Rupee",
            plural: "Rupees",
            fractionalUnit: {
              name: "Paisa",
              plural: "Paisa",
            },
          }
        : {
            name: "Dollar",
            plural: "Dollars",
            fractionalUnit: {
              name: "cent",
              plural: "cents",
            },
          },
    },
  });

  //since amount could be round-off
  const decimalFormatter = useDecimalPlaceFormatter();

  return (number) => {
    if (!number || isNaN(number)) {
      return "";
    }
    const formattedNumber = decimalFormatter(parseFloat(number));
    return toWords.convert(formattedNumber);
  };
}
