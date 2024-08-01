import { useUserStore } from "@/stores/user";
import { format } from "date-fns";

export function useDateFormatter() {
  const dateFormat = useUserStore((state) => state.preferences.dateFormat);

  return function formatter(date, { time } = {}) {
    return format(date, dateFormat + (time ? " h:mm a" : ""));
  };
}
