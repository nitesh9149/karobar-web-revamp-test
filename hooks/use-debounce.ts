import { useEffect, useState } from "react";

export function useDebounce<TValue>(value: TValue, delay: number = 200) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    let id = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => clearTimeout(id);
  }, [delay, value]);

  return debouncedValue;
}
