import { useUserStore } from "@/stores/user";
import { numberFormats } from "@/config/region";

function useNumberFormatter() {
  const numberFormat = useUserStore((state) => state.preferences.numberFormat);

  return function (number: number) {
    if (numberFormat === numberFormats.indian) {
      return new Intl.NumberFormat("en-IN").format(number);
    }
    return new Intl.NumberFormat("en-US").format(number);
  };
}

export { useNumberFormatter };
