import { useCallback, useEffect, useRef, useState } from "react";
import { useTrackBannerClick, useTrackBannerView } from "./queries-mutations";

const VIEW_THRESHOLD = 0.75;
const VIEW_DWELL_MS = 2000;
const VIEW_COOLDOWN_MS = 5000;

export function useBannerImpression(bannerId: string | undefined) {
  const [node, setNode] = useState<HTMLElement | null>(null);
  const ref = useCallback((el: HTMLElement | null) => {
    setNode(el);
  }, []);
  const dwellTimerRef = useRef<number | null>(null);
  const lastViewAtRef = useRef<number>(0);

  const { mutate: sendView } = useTrackBannerView();
  const { mutate: sendClick } = useTrackBannerClick();

  const clearDwellTimer = () => {
    if (dwellTimerRef.current !== null) {
      window.clearTimeout(dwellTimerRef.current);
      dwellTimerRef.current = null;
    }
  };

  const registerView = useCallback(() => {
    if (!bannerId) return;
    const now = Date.now();
    if (now - lastViewAtRef.current < VIEW_COOLDOWN_MS) return;
    lastViewAtRef.current = now;
    sendView(bannerId);
  }, [bannerId, sendView]);

  // Set up IntersectionObserver + Page Visibility tracking
  useEffect(() => {
    if (!bannerId || !node || typeof IntersectionObserver === "undefined") {
      return;
    }

    let isIntersecting = false;

    const startDwellIfEligible = () => {
      if (dwellTimerRef.current !== null) return; // already counting down
      if (!isIntersecting) return;
      if (document.visibilityState !== "visible") return;
      // If still within cooldown, don't bother starting the dwell timer.
      if (Date.now() - lastViewAtRef.current < VIEW_COOLDOWN_MS) return;

      dwellTimerRef.current = window.setTimeout(() => {
        dwellTimerRef.current = null;
        registerView();
      }, VIEW_DWELL_MS);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isIntersecting =
          entry.isIntersecting && entry.intersectionRatio >= VIEW_THRESHOLD;

        if (isIntersecting) {
          startDwellIfEligible();
        } else {
          // Out of view: cancel any pending dwell timer.
          clearDwellTimer();
        }
      },
      { threshold: [0, VIEW_THRESHOLD, 1] },
    );

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        startDwellIfEligible();
      } else {
        clearDwellTimer();
      }
    };

    observer.observe(node);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      clearDwellTimer();
    };
  }, [bannerId, node, registerView]);

  const onClick = useCallback(() => {
    if (!bannerId) return;
    sendClick(bannerId);
    lastViewAtRef.current = Date.now();
    sendView(bannerId);
  }, [bannerId, sendClick, sendView]);

  return { ref, onClick };
}
