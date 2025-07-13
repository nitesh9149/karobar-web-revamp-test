import { useTranslation } from "@/lib/next-i18next";
import { useUserStore } from "@/stores/user";
import { getFilterKeywordTransKeyFromDateRange } from "@/utils";
import { DateRange } from "react-day-picker";

export function useTranslatedKeywordFromDateRange(range: DateRange) {
  const { t } = useTranslation();
  const calendarType = useUserStore((state) => state.preferences.calendarType);
  return t(getFilterKeywordTransKeyFromDateRange(range, calendarType)!);
}
