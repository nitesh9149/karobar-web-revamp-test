import { useUserStore } from "@/stores/user";
import { PositiveDecimalInput } from "./ui/input";
import { forwardRef } from "react";
import { useTranslation } from "@/lib/next-i18next";
import { CurrencyPositionEnum } from "@/config/region";

const InputWithCurrencyPrefix = forwardRef(
  /**
   * @param {{ currencyCodeAtStart?: boolean } & Record<string, any>} props
   * @param {any} ref
   */
  ({ currencyCodeAtStart, ...props }, ref) => {
    const { t } = useTranslation();
    const { preferences } = useUserStore();

    const translatedCurrencyCode = t(preferences.currency.translation || "npr");

    const isCurrencyPositionStart =
      preferences.currencyPosition.toLowerCase() === CurrencyPositionEnum.start;

    const removeTrailingDot = translatedCurrencyCode.includes(".")
      ? translatedCurrencyCode.slice(0, translatedCurrencyCode.length - 1)
      : translatedCurrencyCode;

    return (
      <PositiveDecimalInput
        ref={ref}
        startIcon={
          currencyCodeAtStart
            ? translatedCurrencyCode
            : isCurrencyPositionStart
              ? translatedCurrencyCode
              : null
        }
        endIcon={isCurrencyPositionStart ? null : removeTrailingDot}
        {...props}
      />
    );
  },
);

InputWithCurrencyPrefix.displayName = "InputWithCurrencyPrefix";

export { InputWithCurrencyPrefix };
