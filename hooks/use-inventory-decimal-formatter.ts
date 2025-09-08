import { useBusinessStore } from "@/stores/business";
import { useCallback } from "react";

export function useInventoryDecimalFormatter() {
  const decimalPlaces = useBusinessStore(
    (state) => state.settings.inventorySettings.decimalPlaces,
  );
  const decimalPlace = decimalPlaces || 3;

  const formatter = useCallback(
    (number: number) => {
      return Number(number.toFixed(decimalPlace));
    },
    [decimalPlace],
  );

  return formatter;
}
