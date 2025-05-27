import { useNumberFormatter } from "./use-number-formatter";
import { useDecimalPlaceFormatter } from "./use-decimal-place-formatter";
import { currencyPositions } from "@/config/region";
import { useUserStore } from "@/stores/user";
import { useShallow } from "zustand/react/shallow";

export function useCurrencyPositionFormatter(
  options: { privacyMode?: boolean } = { privacyMode: false },
) {
  const numberFormatter = useNumberFormatter();
  const decimalFormatter = useDecimalPlaceFormatter();

  const { currency, currencyPosition } = useUserStore(
    useShallow((state) => ({
      currency: state.preferences.currency,
      currencyPosition: state.preferences.currencyPosition,
    })),
  );

  return (
    number: number | string,
    formatterOptions: { privacyMode?: boolean; formattedStr?: string } = {
      privacyMode: false,
    },
  ) => {
    const privacyMode = formatterOptions.privacyMode || options.privacyMode;

    if (formatterOptions.formattedStr && privacyMode) {
      return formatterOptions.formattedStr;
    }

    let formattedStr = privacyMode
      ? "X".repeat(6)
      : numberFormatter(decimalFormatter(+number));

    if (currencyPositions.start === currencyPosition) {
      formattedStr = currency.code + ". " + formattedStr;
    } else {
      formattedStr = formattedStr + " " + currency.code;
    }
    return formattedStr;
  };
}
