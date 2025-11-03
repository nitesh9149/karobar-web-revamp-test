import { useUserStore } from "@/stores/user";
import { useShallow } from "zustand/react/shallow";
import { CurrencyPositionEnum } from "@/config/region";
import { useNumberFormatter } from "./use-number-formatter";
import { useDecimalPlaceFormatter } from "./use-decimal-place-formatter";
import { useCallback } from "react";
import { useTranslation } from "@/lib/next-i18next";

function useCurrencyPositionFormatter(
  options: { privacyMode?: boolean } = { privacyMode: false },
) {
  const { t } = useTranslation();
  const numberFormatter = useNumberFormatter();
  const decimalFormatter = useDecimalPlaceFormatter();

  const { currency, currencyPosition } = useUserStore(
    useShallow((state) => ({
      currency: state.preferences.currency,
      currencyPosition: state.preferences.currencyPosition.toLowerCase(),
    })),
  );

  const formatter = useCallback(
    (
      number: number | string,
      formatterOptions: {
        privacyMode?: boolean;
        formattedStr?: string;
        currencyPosition?: string;
      } = {
        privacyMode: false,
      },
    ) => {
      const privacyMode = formatterOptions.privacyMode || options.privacyMode;
      const currencyPos = formatterOptions.currencyPosition ?? currencyPosition;

      if (formatterOptions.formattedStr && privacyMode) {
        return formatterOptions.formattedStr;
      }

      let formattedStr = privacyMode
        ? "X".repeat(6)
        : numberFormatter(decimalFormatter(+number));

      const translatedCurrencyCode = t(currency.translation || "npr");

      if (CurrencyPositionEnum.start === currencyPos) {
        formattedStr = translatedCurrencyCode + " " + formattedStr;
      } else {
        const removeTrailingDot = translatedCurrencyCode.includes(".")
          ? translatedCurrencyCode.slice(0, translatedCurrencyCode.length - 1)
          : translatedCurrencyCode;

        formattedStr = formattedStr + " " + removeTrailingDot;
      }

      return formattedStr;
    },
    [
      t,
      currency.translation,
      currencyPosition,
      decimalFormatter,
      numberFormatter,
      options.privacyMode,
    ],
  );

  return formatter;
}

export { useCurrencyPositionFormatter };
