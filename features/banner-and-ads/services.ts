import { authAxios } from "@/lib/axios";

function getBanners() {
  return async () => {
    const response = await authAxios.get("/banners/banners/", {
      params: { platform: "web" },
    });
    return response.data;
  };
}

function getBannersWebImpressions(
  idx: string,
  params: {
    update_type: "view" | "click";
  },
) {
  return async () => {
    const response = await authAxios.get(
      `banners/banners/${idx}/web-impressions/`,
      {
        params: { ...params },
      },
    );
    return response.data;
  };
}

export { getBanners, getBannersWebImpressions };
