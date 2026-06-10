import { authAxios } from "@/lib/axios";

function getBanners() {
  return async () => {
    const response = await authAxios.get("/banners/banners/", {
      params: { platform: "web" },
    });
    return response.data;
  };
}

async function trackBannerView(idx: string) {
  const response = await authAxios.post(
    `banners/banners/${idx}/web-impressions-view/`,
    { update_type: "view" },
  );
  return response.data;
}

async function trackBannerClick(idx: string) {
  const response = await authAxios.post(
    `banners/banners/${idx}/web-impressions-click/`,
    { update_type: "click" },
  );
  return response.data;
}

export { getBanners, trackBannerView, trackBannerClick };
