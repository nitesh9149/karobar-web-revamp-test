import { useMutation, useQuery } from "@tanstack/react-query";
import { getBanners, trackBannerClick, trackBannerView } from "./services";

function useBanners() {
  return useQuery({
    queryKey: ["banners"],
    queryFn: getBanners(),
    staleTime: 1000 * 60 * 30,
  });
}

function useTrackBannerView() {
  return useMutation({
    mutationFn: (idx: string) => trackBannerView(idx),
  });
}

function useTrackBannerClick() {
  return useMutation({
    mutationFn: (idx: string) => trackBannerClick(idx),
  });
}

export { useBanners, useTrackBannerView, useTrackBannerClick };
