import { useUserStore } from "@/stores/user";
import { useShallow } from "zustand/react/shallow";
import { currencyPositions } from "@/config/region";
import { useNumberFormatter } from "./use-number-formatter";
import { useDecimalPlaceFormatter } from "./use-decimal-place-formatter";

export function useCurrencyPositionFormatter(options = { privacyMode: false }) {
  const numberFormatter = useNumberFormatter();
  const decimalFormatter = useDecimalPlaceFormatter();

  const { currency, currencyPosition } = useUserStore(
    useShallow((state) => ({
      currency: state.preferences.currency,
      currencyPosition: state.preferences.currencyPosition,
    })),
  );

  return (
    number,
    formatterOptions = { privacyMode: false, currencyPosition: undefined },
  ) => {
    const privacyMode = formatterOptions.privacyMode || options.privacyMode;
    const currencyPos = formatterOptions.currencyPosition ?? currencyPosition;

    if (formatterOptions.formattedStr && privacyMode) {
      return formatterOptions.formattedStr;
    }

    let formattedStr = privacyMode
      ? "X".repeat(6)
      : numberFormatter(decimalFormatter(+number));

    if (currencyPositions.start === currencyPos) {
      formattedStr = currency.code + ". " + formattedStr;
    } else {
      formattedStr = formattedStr + " " + currency.code;
    }

    return formattedStr;
  };
}
