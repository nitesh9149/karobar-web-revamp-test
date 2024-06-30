import { usePreferences } from "@/context/preference";
import { numberFormats } from "@/config/region";
import { ToWords } from "to-words";

export function useNumberToWordFormatter() {
  const toWords = new ToWords({
    localeCode: "en-US",
    converterOptions: {
      currency: true,
    },
  });
  const {
    preferences: { numberFormat },
  } = usePreferences();

  return (number) => {
    if (!number || !typeof number !== "number") {
      return "";
    }
    // if (numberFormat === numberFormats.indian) {
    //   return "indian";
    // }
    return toWords.convert(number);
  };
}
