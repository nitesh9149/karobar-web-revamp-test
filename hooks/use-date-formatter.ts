import { format } from "date-fns";
import { useUserStore } from "@/stores/user";
import NepaliDate from "nepali-date-converter";
import { useShallow } from "zustand/react/shallow";
import { useCallback } from "react";
import { CalendarTypeEnum, DateFormatEnum } from "@/config/region";
import { useLanguage } from "./use-language";
import { useNepaliCalendarLanguageCode } from "./use-nepali-calendar-language-code";

export const NEPALI_DATE_FORMAT_MAPPING = {
  // need to add this on our custom nepaliDateParse which extends nepali-date-converter parser
  [DateFormatEnum.yyyymmdd]: "YYYY MMM DD",
  [DateFormatEnum.ddmmyyyy]: "DD MMM YYYY",
  [DateFormatEnum.mmmddyyyy]: "MMM DD, YYYY",

  // these formats are supported by nepali-date-convert parser
  [DateFormatEnum.yyyymmddHyphen]: "YYYY-MM-DD",
  [DateFormatEnum.yyyymmddSlash]: "YYYY/MM/DD",
  [DateFormatEnum.mmddyyyy]: "MM/DD/YYYY",

  // for formatting date in charts
  MMM: "MMM",
  "MMM dd": "MMM DD",
  "MMM yyyy": "MMM YYYY",
  "MMMM dd": "MMMM DD",
  "MMMM YYYY": "MMMM DD",
};

type FormatterOptions = {
  time?: boolean;
  formatStr?: string;
  turnOffMapping?: boolean;
  nepaliCalendarLanguageCode?: "np" | "en";
};

export function useDateFormatter(customCalendarType?: CalendarTypeEnum) {
  const [language] = useLanguage();
  const nepaliCalendarLanguageCode = useNepaliCalendarLanguageCode();
  const {
    dateFormat,
    timeFormat,
    calendarType: preferredCalendarType,
  } = useUserStore(
    useShallow((state) => ({
      timeFormat: state.preferences.timeFormat,
      dateFormat: state.preferences.dateFormat,
      calendarType: state.preferences.calendarType,
    })),
  );
  const calendarType = customCalendarType ?? preferredCalendarType;

  const formatter = useCallback(
    (value: Date | number | string, options: FormatterOptions = {}) => {
      const locale = language.dateLocale;
      const date = value instanceof Date ? value : new Date(value);
      const dateFormatStr = options.formatStr ?? dateFormat;
      const formattedTime = options.time
        ? format(date, timeFormat, { locale })
        : "";

      if (calendarType === CalendarTypeEnum.bs) {
        try {
          return `${NepaliDate.fromAD(date).format(
            options.turnOffMapping
              ? dateFormatStr
              : NEPALI_DATE_FORMAT_MAPPING[dateFormatStr],
            options.nepaliCalendarLanguageCode ?? nepaliCalendarLanguageCode,
          )} ${formattedTime}`;
        } catch {
          // The date is outside the BS<->AD converter's supported range
          // (BS 2000/01/01 - 2090/12/30). Fall back to Gregorian formatting
          // instead of throwing and crashing the page.
          return `${format(date, dateFormatStr, { locale })} ${formattedTime}`;
        }
      }

      return `${format(date, dateFormatStr, { locale })} ${formattedTime}`;
    },
    [
      language,
      dateFormat,
      timeFormat,
      calendarType,
      nepaliCalendarLanguageCode,
    ],
  );

  return formatter;
}
