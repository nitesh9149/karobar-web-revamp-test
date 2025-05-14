import { format } from "date-fns";
import { useUserStore } from "@/stores/user";
import NepaliDate from "nepali-date-converter";
import { useShallow } from "zustand/react/shallow";
import { calendarTypes, dateFormats } from "@/config/region";
import { useCallback } from "react";

export const NEPALI_DATE_FORMAT_MAPPING = {
  // need to add this on our custom nepaliDateParse which extends
  // nepali-date-converter parser
  [dateFormats.yyyymmdd]: "YYYY MMM DD",
  [dateFormats.ddmmyyyy]: "DD MMM YYYY",
  [dateFormats.mmmddyyyy]: "MMM DD, YYYY",

  // these formats are supported by nepali-date-convert parser
  [dateFormats.yyyymmddHyphen]: "YYYY-MM-DD",
  [dateFormats.yyyymmddSlash]: "YYYY/MM/DD",
  [dateFormats.mmddyyyy]: "MM/DD/YYYY",
};

type FormatterOptions = {
  time?: boolean;
  formatStr?: string;
  turnOffMapping?: boolean;
};

export function useDateFormatter() {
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

      if (calendarType === calendarTypes.bs) {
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
