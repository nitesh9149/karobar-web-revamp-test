import { usePreferences } from "@/context/preference";
import { format } from "date-fns";

export function useDateFormatter() {
  const { preferences } = usePreferences();
  const { dateFormat } = preferences;

  return function formatter(date) {
    return format(date, dateFormat);
  };
}
