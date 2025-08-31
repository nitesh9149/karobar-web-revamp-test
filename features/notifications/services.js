import { authAxios } from "@/lib/axios";

function getNotifications(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/notifications/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}

function getNotificationsMarkAsRead() {
  return async () => {
    const response = await authAxios.get("/notifications/mark-as-read/");
    return response.data;
  };
}

function getNotificationsCount(params) {
  return async () => {
    const response = await authAxios.get("/notifications/count/", {
      params: { ...params },
    });
    return response.data;
  };
}

export { getNotifications, getNotificationsMarkAsRead, getNotificationsCount };
