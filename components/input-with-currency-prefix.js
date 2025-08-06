import { useUserStore } from "@/stores/user";
import { PositiveDecimalInput } from "./ui/input";
import { forwardRef } from "react";
import { useTranslation } from "@/lib/next-i18next";
import { CurrencyPositionEnum } from "@/config/region";

const InputWithCurrencyPrefix = forwardRef((props, ref) => {
  const { t } = useTranslation();
  const { preferences } = useUserStore();
  const isCurrencyPositionStart =
    preferences.currencyPosition === CurrencyPositionEnum.start;
  const translatedCurrencyCode = t(preferences.currency.translation);

  const removeTrailingDot = translatedCurrencyCode.includes(".")
    ? translatedCurrencyCode.slice(0, translatedCurrencyCode.length - 1)
    : translatedCurrencyCode;

  return (
    <PositiveDecimalInput
      ref={ref}
      {...props}
      startIcon={isCurrencyPositionStart ? translatedCurrencyCode : null}
      endIcon={isCurrencyPositionStart ? null : removeTrailingDot}
    />
  );
});

InputWithCurrencyPrefix.displayName = "InputWithCurrencyPrefix";

export { InputWithCurrencyPrefix };
