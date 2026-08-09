import { useCallback } from "react";
import { useUserStore } from "@/stores/user";
import { NumberFormat } from "./use-number-formatter";
import { useUserCountry } from "./use-user-country";

const MAX_QUANTITY_DECIMAL_PLACES = 3;

export function useQuantityFormatter() {
  const country = useUserCountry();
  const numberFormat = useUserStore((state) => state.preferences.numberFormat);

  return useCallback(
    (number: number) => {
      const cappedValue = Number(
        Number(number).toFixed(MAX_QUANTITY_DECIMAL_PLACES),
      );
      return NumberFormat.format(cappedValue, {
        formatType: numberFormat,
        intlCodeForNumberFormat: country.intlCodeForNumberFormat,
      });
    },
    [numberFormat, country.intlCodeForNumberFormat],
  );
}
