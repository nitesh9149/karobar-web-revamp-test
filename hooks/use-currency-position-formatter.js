import { useNumberFormatter } from "./use-number-formatter";
import { useDecimalPlaceFormatter } from "./use-decimal-place-formatter";
import { currencyPositions } from "@/config/region";
import { useUserStore } from "@/stores/user";
import { useShallow } from "zustand/react/shallow";

export function useCurrencyPositionFormatter({ amountVisibility = true } = {}) {
  const numberFormatter = useNumberFormatter();
  const decimalFormatter = useDecimalPlaceFormatter();

  const { currency, currencyPosition } = useUserStore(
    useShallow((state) => ({
      currency: state.preferences.currency,
      currencyPosition: state.preferences.currencyPosition,
    }))
  );

  return (number) => {
    let formattedStr = amountVisibility
      ? numberFormatter(decimalFormatter(+number))
      : "X".repeat(6);

    if (currencyPositions.start === currencyPosition) {
      formattedStr = currency.code + ". " + formattedStr;
    } else {
      formattedStr = formattedStr + " " + currency.code;
    }
    return formattedStr;
  };
}
