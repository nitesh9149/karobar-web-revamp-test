import { useCallback } from "react";

export function useDecimalPlaceFormatter() {
  const formatter = useCallback(
    (number: number) => Number(number.toFixed(2)),
    [],
  );
  return formatter;
}
