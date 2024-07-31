
import { usePreferences } from "@/context/preference";
import { useNumberFormatter } from "./use-number-formatter";
import { useDecimalPlaceFormatter } from "./use-decimal-place-formatter";
import { currencyPositions } from "@/config/region";

export function useCurrencyPositionFormatter() {
  const numberFormatter = useNumberFormatter();
  const decimalFormatter = useDecimalPlaceFormatter();
  const {
    preferences: { currencyPosition, currency },
  } = usePreferences();

  return (number) => {
    let formattedStr = numberFormatter(decimalFormatter(+number));
    if (currencyPositions.start === currencyPosition) {
      formattedStr = currency.code + ". " + formattedStr;
    } else {
      formattedStr = formattedStr + " " + currency.code;
    }
    return formattedStr;
  };
}
