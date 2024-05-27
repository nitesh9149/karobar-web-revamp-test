import { useEffect, useState } from "react";

function useDebounce(value, delay = 200) {
  const [state, setState] = useState(value);
  useEffect(() => {
    let id = setTimeout(() => {
      setState(value);
    }, delay);

    return () => clearTimeout(id);
  }, [value, delay]);

  return state;
}

export { useDebounce };
