import { format } from "date-fns";
import { useUserStore } from "@/stores/user";
import NepaliDate from "nepali-date-converter";
import { useShallow } from "zustand/react/shallow";
import { useCallback } from "react";
import { CalendarTypeEnum, DateFormatEnum } from "@/config/region";
import { useLanguage } from "./use-language";

export const NEPALI_DATE_FORMAT_MAPPING = {
  // need to add this on our custom nepaliDateParse which extends nepali-date-converter parser
  [DateFormatEnum.yyyymmdd]: "YYYY MMM DD",
  [DateFormatEnum.ddmmyyyy]: "DD MMM YYYY",
  [DateFormatEnum.mmmddyyyy]: "MMM DD, YYYY",

  // these formats are supported by nepali-date-convert parser
  [DateFormatEnum.yyyymmddHyphen]: "YYYY-MM-DD",
  [DateFormatEnum.yyyymmddSlash]: "YYYY/MM/DD",
  [DateFormatEnum.mmddyyyy]: "MM/DD/YYYY",
};

type FormatterOptions = {
  time?: boolean;
  formatStr?: string;
  turnOffMapping?: boolean;
};

export function useDateFormatter() {
  const [language] = useLanguage();
  const { dateFormat, timeFormat, calendarType } = useUserStore(
    useShallow((state) => ({
      timeFormat: state.preferences.timeFormat,
      dateFormat: state.preferences.dateFormat,
      calendarType: state.preferences.calendarType,
    })),
  );

  const formatter = useCallback(
    (
      value: Date | number | string,
      { time, formatStr, turnOffMapping = false }: FormatterOptions = {},
    ) => {
      const date = value instanceof Date ? value : new Date(value);
      const dateFormatStr = formatStr ?? dateFormat;
      const formattedTime = time ? format(date, timeFormat) : "";

      if (calendarType === CalendarTypeEnum.bs) {
        return `${NepaliDate.fromAD(date).format(
          turnOffMapping
            ? dateFormatStr
            : NEPALI_DATE_FORMAT_MAPPING[dateFormatStr],
        )} ${formattedTime}`;
      }

      return `${format(date, dateFormatStr)} ${formattedTime}`;
    },
    [calendarType, dateFormat, timeFormat],
  );

  return formatter;
}
