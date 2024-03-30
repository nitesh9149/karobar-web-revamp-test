import { isBrowser } from "@/lib/utils";
import { useEffect, useState } from "react";

const getInitialState = (query, defaultState) => {
  // Prevent a React hydration mismatch when a default value is provided by not defaulting to window.matchMedia(query).matches.
  if (defaultState !== undefined) {
    return defaultState;
  }

  if (isBrowser) {
    return window.matchMedia(query).matches;
  }

  // A default value has not been provided, and you are rendering on the server, warn of a possible hydration mismatch when defaulting to false.
  if (process.env.NODE_ENV !== "production") {
    console.warn(
      "`useMedia` When server side rendering, defaultState should be defined to prevent a hydration mismatches."
    );
  }

  return false;
};

const useMedia = (query, defaultState) => {
  const [state, setState] = useState(getInitialState(query, defaultState));

  useEffect(() => {
    let mounted = true;
    const mql = window.matchMedia(query);
    const onChange = () => {
      if (!mounted) {
        return;
      }
      setState(!!mql.matches);
    };

    mql.addEventListener("change", onChange);
    setState(mql.matches);

    return () => {
      mounted = false;
      mql.removeEventListener("change", onChange);
    };
  }, [query]);

  return state;
};

// this hooks call's the callback function when the specified media query matches
function useMediaQueryCallback({ mq, callback }) {
  useEffect(() => {
    const media = window.matchMedia(mq);
    function observeMediaQueryChange() {
      if (media.matches) {
        callback();
      }
    }
    media.addEventListener("change", observeMediaQueryChange);
    return () => media.removeEventListener("change", observeMediaQueryChange);
  }, [callback, mq]);
}

export { useMediaQueryCallback, useMedia };
