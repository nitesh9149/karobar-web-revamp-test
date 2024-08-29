import { authAxios } from "@/lib/axios";

function getNotifications(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/notifications/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}

export { getNotifications };
