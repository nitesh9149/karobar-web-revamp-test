import { useEffect } from "react";
import { capitalize } from "@/utils";
import { useRouter } from "next/router";
import mixpanel from "@/lib/mixpanel";

export function usePageViewTrack() {
  const router = useRouter();
  const type = router.query.type;

  useEffect(() => {
    if (router.isReady) {
      const route = router.route;
      const segments = route.slice(1).split("/");

      let eventName = "";

      for (const segment of segments) {
        if (segment.split("-").length > 1) {
          for (const word of segment.split("-")) {
            eventName += capitalize(word);
          }
        } else if (/\[.+?\]/.test(segment)) {
          const dynamicSegment = segment.match(/\[(.+?)\]/)[1];

          if (dynamicSegment === "type") {
            const actualValue = type;
            // sales-return is not consistent with other words. The following function
            // will transform it to SalesReturn
            actualValue.split("-").forEach((value) => {
              eventName += capitalize(value);
            });
          } else {
            eventName += "Detail";
          }
        } else {
          eventName += capitalize(segment);
        }
      }
      mixpanel.trackPageView(eventName);
    }
  }, [router.route, router.isReady, type]);
}
