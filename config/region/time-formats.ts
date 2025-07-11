import { ValueOf } from "@/types";

const timeFormats = {
  twelveHour: "h:mm a",
  twentyFourHour: "H:mm",
} as const;

type TimeFormat = ValueOf<typeof timeFormats>;

export type { TimeFormat };
export { timeFormats };
