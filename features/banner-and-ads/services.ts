import { authAxios } from "@/lib/axios";

function getBanners() {
  return async () => {
    const response = await authAxios.get("/banners/banners/", {
      params: { platform: "web" },
    });
    return response.data;
  };
}

export { getBanners };
