import { decimalPlaces } from "@/config/region";
import { usePreferences } from "@/context/preference";

export function useDecimalPlaceFormatter() {
  const {
    preferences: { decimalPlace },
  } = usePreferences();

  return (number) => {
    switch (decimalPlace) {
      case decimalPlaces[0]: {
        return number.toFixed(0);
      }
      case decimalPlaces[1]: {
        return number.toFixed(1);
      }
      case decimalPlaces[2]: {
        return number.toFixed(2);
      }
      case decimalPlaces[3]: {
        return number.toFixed(3);
      }
    }
  };
}
