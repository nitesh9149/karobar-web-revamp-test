import { numberFormats } from "@/config/region";
import { usePreferences } from "@/context/preference";

function useNumberFormatter() {
  const {
    preferences: { numberFormat },
  } = usePreferences();

  return function (number) {
    if (numberFormat === numberFormats.indian) {
      return new Intl.NumberFormat("en-IN").format(number);
    }
    return new Intl.NumberFormat("en-US").format(number);
  };
}

export { useNumberFormatter };
