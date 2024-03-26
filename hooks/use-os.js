// Os mean's operating system
import { useState, useEffect } from "react";

const OS_TYPES = {
  WINDOWS: "Windows",
  LINUX: "Linux",
  MAC: "Mac",
};

function useOsMatch({ initialValue = false, os }) {
  const [osMatched, setOsMatched] = useState(initialValue);

  useEffect(() => {
    const osFromUserAgent = window.navigator.userAgent;
    setOsMatched(osFromUserAgent.includes(os));
  }, [os]);

  return osMatched;
}

export { OS_TYPES, useOsMatch };
