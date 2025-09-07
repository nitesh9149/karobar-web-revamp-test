import { useBusinessStore } from "@/stores/business";
import { useCallback } from "react";

export function useInventoryDecimalFormatter() {
  const decimalPlaces = useBusinessStore(
    (state) => state.settings.inventorySettings.decimalPlaces,
  );
  const decimalPlace = decimalPlaces || 3;

  const formatter = useCallback(
    (number: number) => {
      console.log("Inside InventoryDecimalFormatter formatter before", number);
      const output = Number(number.toFixed(decimalPlace));
      console.log("Inside InventoryDecimalFormatter formatter", output);
      return output;
    },
    [decimalPlace],
  );

  return formatter;
}
