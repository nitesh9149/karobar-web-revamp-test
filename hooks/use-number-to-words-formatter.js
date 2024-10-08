import { numberFormats } from "@/config/region";
import { ToWords } from "to-words";
import { useDecimalPlaceFormatter } from "./use-decimal-place-formatter";
import { useUserStore } from "@/stores/user";

export function useNumberToWordFormatter() {
  const toWords = new ToWords({
    localeCode: "en-IN",
    converterOptions: {
      currency: true,
      ignoreDecimal: false,
      currencyOptions: {
        name: "Rupee",
        plural: "Rupees",
        fractionalUnit: {
          name: "Paisa",
          plural: "Paisa",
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
