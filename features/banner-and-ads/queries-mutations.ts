import { useQuery } from "@tanstack/react-query";
import { getBanners, getBannersWebImpressions } from "./services";

function useBanners() {
  return useQuery({
    queryKey: ["banners"],
    queryFn: getBanners(),
    staleTime: 1000 * 60 * 30,
  });
}

function useBannersWebImpressions(
  idx: string,
  params: {
    update_type: "view" | "click";
  },
) {
  return useQuery({
    queryKey: ["banners", idx, params],
    queryFn: getBannersWebImpressions(idx, params),
  });
}

export { useBanners, useBannersWebImpressions };
