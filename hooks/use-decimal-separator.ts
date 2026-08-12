import { useUserCountry } from "./use-user-country";

// Locale decimal separator (e.g. "." or ",") derived from the user's country.
export function useDecimalSeparator() {
  const country = useUserCountry();
  const parts = new Intl.NumberFormat(
    country.intlCodeForNumberFormat,
  ).formatToParts(123.23);
  return parts.find((part) => part.type === "decimal")!.value;
}
