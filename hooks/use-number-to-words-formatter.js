import { usePreferences } from "@/context/preference";
import { numberFormats } from "@/config/region";
import { ToWords } from "to-words";
import { useDecimalPlaceFormatter } from "./use-decimal-place-formatter";

export function useNumberToWordFormatter() {
  const {
    preferences: { numberFormat },
  } = usePreferences();

  const toWords = new ToWords({
    localeCode: numberFormat === numberFormats.indian ? "en-IN" : "en-US",
    converterOptions: {
      currency: true,
      ignoreDecimal: false,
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
