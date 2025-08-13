import { useTranslation } from "@/lib/next-i18next";
import { useUserStore } from "@/stores/user";
import { getFilterKeywordTransKeyFromDateRange } from "@/utils";
import { DateRange } from "react-day-picker";

export function useTranslatedKeywordFromDateRange(range: DateRange) {
  const { t } = useTranslation();
  return t(useKeywordFromDateRange(range));
}

export function useKeywordFromDateRange(range: DateRange) {
  const calendarType = useUserStore((state) => state.preferences.calendarType);
  return getFilterKeywordTransKeyFromDateRange(range, calendarType)!;
}
