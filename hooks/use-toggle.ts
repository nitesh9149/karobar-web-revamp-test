import { useCallback, useState } from "react";

export function useToggle(defaultValue: boolean = false) {
  const [value, setValue] = useState(defaultValue);

  const toggle = useCallback(() => {
    setValue((prev) => !prev);
  }, []);

  return [value, toggle] as const;
}
