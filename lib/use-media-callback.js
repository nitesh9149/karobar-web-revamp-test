import { useEffect } from "react";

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

export { useMediaQueryCallback };
