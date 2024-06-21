import { authAxios } from "@/lib/axios";

function getInventorySettings(businessIdx) {
  return async function () {
    const response = await authAxios.get(
      `/business/${businessIdx}/inventory-settings/`
    );
    return response.data;
  };
}

function updateInventorySettings(businessIdx) {
  return async (payload) => {
    const response = await authAxios.patch(
      `/business/${businessIdx}/inventory-settings/`,
      payload
    );
    return response.data;
  };
}

export { getInventorySettings, updateInventorySettings };
