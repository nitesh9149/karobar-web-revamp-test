import { useUserStore } from "@/stores/user";
import { numberFormats } from "@/config/region";
import { useCallback } from "react";

function useNumberFormatter() {
  const numberFormat = useUserStore((state) => state.preferences.numberFormat);

  const formatter = useCallback(
    (value: number) => {
      if (numberFormat === numberFormats.nepali) {
        return new Intl.NumberFormat("en-IN").format(value);
      }
      return new Intl.NumberFormat("en-US").format(value);
    },
    [numberFormat],
  );

  return formatter;
}

export { useNumberFormatter };
