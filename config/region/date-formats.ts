import { ValueOf } from "@/types";

const dateFormats = {
  yyyymmdd: "yyyy MMM dd",
  ddmmyyyy: "dd MMM yyyy",
  yyyymmddHyphen: "yyyy-MM-dd",
  yyyymmddSlash: "yyyy/MM/dd",
  mmddyyyy: "MM/dd/yyyy",
  mmmddyyyy: "MMM dd, yyyy",
} as const;

type DateFormat = ValueOf<typeof dateFormats>;

export type { DateFormat };
export { dateFormats };
