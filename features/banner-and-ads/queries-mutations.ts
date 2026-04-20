import { useQuery } from "@tanstack/react-query";
import { getBanners } from "./services";

function useBanners() {
  return useQuery({
    queryKey: ["banners"],
    queryFn: getBanners(),
  });
}

export { useBanners };
