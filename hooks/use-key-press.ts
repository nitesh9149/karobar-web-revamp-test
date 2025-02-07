// key ==> keyboard events
// cb  ==> memoized callback function

import { useEffect } from "react";

export function useKeyPress(key: string, cb: (e: KeyboardEvent) => void) {
  useEffect(() => {
    window.document.addEventListener(key, cb);
    return () => window.document.removeEventListener(key, cb);
  }, [cb, key]);
}
