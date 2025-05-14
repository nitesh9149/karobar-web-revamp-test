import { useInventoryDecimalFormatter } from "./use-inventory-decimal-formatter";
import { useNumberFormatter } from "./use-number-formatter";

export function useQuantityFormatter() {
  const inventoryDecimalFormatter = useInventoryDecimalFormatter();
  const numberFormatter = useNumberFormatter();
  return (number: number) => {
    let formattedQuantity = numberFormatter(inventoryDecimalFormatter(+number));
    return formattedQuantity;
  };
}
