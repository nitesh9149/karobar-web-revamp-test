import { useFeatureSetting } from "@/context/feature-setting";
import { useShallow } from "zustand/react/shallow";

export function useInventoryDecimalFormatter() {
  const { inventorySettings } = useFeatureSetting(
    useShallow((state) => ({
      inventorySettings: state.inventorySettings,
    }))
  );
  const decimalPlace = inventorySettings?.decimalPlaces || 3;
  return (number) => {
    return number.toFixed(decimalPlace);
  };
}
