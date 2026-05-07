import { useCallback, useEffect, useRef, useState } from "react";
import type { UseEmblaCarouselType } from "embla-carousel-react";
import { useTrackBannerClick, useTrackBannerView } from "./queries-mutations";

type CarouselApi = UseEmblaCarouselType[1];

const VIEWPORT_THRESHOLD = 0.75;
const VIEW_DWELL_MS = 2000;
const ERROR_COOLDOWN_MS = 60_000;

export function useCarouselBannerImpressions(bannerIds: string[]) {
  const [containerNode, setContainerNode] = useState<HTMLDivElement | null>(
    null,
  );
  const containerRef = useCallback((node: HTMLDivElement | null) => {
    setContainerNode(node);
  }, []);
  const [api, setApi] = useState<CarouselApi>();

  const apiRef = useRef<CarouselApi>();
  apiRef.current = api;
  const bannerIdsRef = useRef<string[]>(bannerIds);
  bannerIdsRef.current = bannerIds;

  const inViewportRef = useRef(false);
  const cooldownUntilRef = useRef(0);
  const cooldownTimerRef = useRef<number | null>(null);
  const dwellTimerRef = useRef<number | null>(null);
  const scheduleRef = useRef<() => void>(() => {});

  const { mutate: sendView } = useTrackBannerView();
  const { mutate: sendClick } = useTrackBannerClick();

  const clearDwellTimer = useCallback(() => {
    if (dwellTimerRef.current !== null) {
      window.clearTimeout(dwellTimerRef.current);
      dwellTimerRef.current = null;
    }
  }, []);

  const startErrorCooldown = useCallback(() => {
    cooldownUntilRef.current = Date.now() + ERROR_COOLDOWN_MS;
    if (cooldownTimerRef.current !== null) {
      window.clearTimeout(cooldownTimerRef.current);
    }
    cooldownTimerRef.current = window.setTimeout(() => {
      cooldownTimerRef.current = null;
      cooldownUntilRef.current = 0;
      scheduleRef.current();
    }, ERROR_COOLDOWN_MS);
  }, []);

  // (Re)start the 2s dwell timer for the currently active slide. If gating
  // conditions (viewport / visibility / cooldown) aren't met, no timer is
  // scheduled — they'll re-trigger this when they change.
  const scheduleDwellForCurrentSlide = useCallback(() => {
    clearDwellTimer();

    const currentApi = apiRef.current;
    const ids = bannerIdsRef.current;
    if (!currentApi || ids.length === 0) return;
    if (!inViewportRef.current) return;
    if (document.visibilityState !== "visible") return;
    if (Date.now() < cooldownUntilRef.current) return;

    const slideIdxAtStart = currentApi.selectedScrollSnap();
    const bannerIdAtStart = ids[slideIdxAtStart];
    if (!bannerIdAtStart) return;

    dwellTimerRef.current = window.setTimeout(() => {
      dwellTimerRef.current = null;

      // Re-check that we're still on the same slide and conditions still hold
      const apiNow = apiRef.current;
      const idsNow = bannerIdsRef.current;
      if (!apiNow) return;
      if (!inViewportRef.current) return;
      if (document.visibilityState !== "visible") return;
      if (Date.now() < cooldownUntilRef.current) return;
      if (apiNow.selectedScrollSnap() !== slideIdxAtStart) return;
      if (idsNow[slideIdxAtStart] !== bannerIdAtStart) return;

      sendView(bannerIdAtStart, {
        onError: () => startErrorCooldown(),
      });
    }, VIEW_DWELL_MS);
  }, [clearDwellTimer, sendView, startErrorCooldown]);

  scheduleRef.current = scheduleDwellForCurrentSlide;

  // Slide changes → cancel any pending dwell, schedule a new one
  useEffect(() => {
    if (!api) return;
    const onSelect = () => scheduleDwellForCurrentSlide();
    api.on("select", onSelect);
    // Schedule for the initial slide as soon as we have an api
    scheduleDwellForCurrentSlide();
    return () => {
      api.off("select", onSelect);
      clearDwellTimer();
    };
  }, [api, scheduleDwellForCurrentSlide, clearDwellTimer]);

  // Viewport tracking
  useEffect(() => {
    const node = containerNode;
    if (!node || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible =
          entry.isIntersecting && entry.intersectionRatio >= VIEWPORT_THRESHOLD;
        const wasVisible = inViewportRef.current;
        inViewportRef.current = visible;
        if (visible && !wasVisible) {
          scheduleDwellForCurrentSlide();
        } else if (!visible && wasVisible) {
          clearDwellTimer();
        }
      },
      { threshold: [0, VIEWPORT_THRESHOLD, 1] },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [containerNode, scheduleDwellForCurrentSlide, clearDwellTimer]);

  // Tab visibility
  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === "visible") {
        scheduleDwellForCurrentSlide();
      } else {
        clearDwellTimer();
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [scheduleDwellForCurrentSlide, clearDwellTimer]);

  // Cleanup any pending timers on unmount
  useEffect(() => {
    return () => {
      if (cooldownTimerRef.current !== null) {
        window.clearTimeout(cooldownTimerRef.current);
      }
      if (dwellTimerRef.current !== null) {
        window.clearTimeout(dwellTimerRef.current);
      }
    };
  }, []);

  const trackSlideClick = useCallback(
    (idx: string | undefined) => {
      if (!idx) return;
      sendClick(idx);
      sendView(idx);
    },
    [sendClick, sendView],
  );

  return { containerRef, setApi, trackSlideClick };
}
