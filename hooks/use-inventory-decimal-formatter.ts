import { useBusinessStore } from "@/stores/business";

export function useInventoryDecimalFormatter() {
  const decimalPlaces = useBusinessStore(
    (state) => state.settings.inventorySettings.decimalPlaces,
  );

  const decimalPlace = decimalPlaces || 3;

  return (number: number) => {
    return number.toFixed(decimalPlace);
  };
}
