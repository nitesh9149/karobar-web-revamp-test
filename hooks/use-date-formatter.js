import { calendarTypes, dateFormats } from "@/config/region";
import { useUserStore } from "@/stores/user";
import { format } from "date-fns";
import NepaliDate from "nepali-date-converter";
import { useShallow } from "zustand/react/shallow";

const NEPALI_DATE_FORMAT_MAPPING = {
  [dateFormats.yyyymmdd]: "YYYY MMM DD",
  [dateFormats.ddmmyyyy]: "DD MMM YYYY",
  [dateFormats.yyyymmddHyphen]: "YYYY-MM-DD",
  [dateFormats.yyyymmddSlash]: "YYYY/MM/DD",
  [dateFormats.mmddyyyy]: "MM/DD/YYYY",
  [dateFormats.mmmddyyyy]: "MMM DD, YYYY",
};

export function useDateFormatter() {
  const { dateFormat, calendarType } = useUserStore(
    useShallow((state) => ({
      dateFormat: state.preferences.dateFormat,
      calendarType: state.preferences.calendarType,
    }))
  );

  return function formatter(date, { time } = {}) {
    const formattedTime = time ? format(date, "h:mm a") : "";

    if (calendarType === calendarTypes.bs) {
      return `${NepaliDate.fromAD(date).format(
        NEPALI_DATE_FORMAT_MAPPING[dateFormat]
      )} ${formattedTime}`;
    }

    return `${format(date, dateFormat)} ${formattedTime}`;
  };
}
