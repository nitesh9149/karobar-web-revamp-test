import { useInventoryDecimalFormatter } from "./use-inventory-decimal-formatter";
import { useNumberFormatter } from "./use-number-formatter";

export function useQuantityFormatter() {
  const inventoryDecimalFormatter = useInventoryDecimalFormatter();
  const numberFormatter = useNumberFormatter();
  return (number: number) => {
    console.log("NumberFormatter formatter before", number);
    const output = numberFormatter(inventoryDecimalFormatter(+number));
    console.log("NumberFormatter formatter", output);
    return output;
  };
}
