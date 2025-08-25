import { useUserStore } from "@/stores/user";
import { getDateRangeFromFilterKeyword } from "@/utils";

export function useDateRangeFromKeyword() {
  const calendarType = useUserStore((state) => state.preferences.calendarType);
  return (keyword: string, type?: string) =>
    getDateRangeFromFilterKeyword(keyword, type ?? calendarType);
}
