import { useUserStore } from "@/stores/user";
import { getDateRangeFromFilterKeyword } from "@/utils";
import { useUserCountry } from "./use-user-country";

export function useDateRangeFromKeyword() {
  const country = useUserCountry();
  const calendarType = useUserStore((state) => state.preferences.calendarType);
  return (keyword: string, type?: string) =>
    getDateRangeFromFilterKeyword(keyword, type ?? calendarType, country);
}
