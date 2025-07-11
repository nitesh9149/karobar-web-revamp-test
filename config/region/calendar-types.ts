import { ValueOf } from "@/types";

const calendarTypes = {
  bs: "BS",
  ad: "AD",
} as const;

type CalendarType = ValueOf<typeof calendarTypes>;

export type { CalendarType };
export { calendarTypes };
