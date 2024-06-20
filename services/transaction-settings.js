import { authAxios } from "@/lib/axios";

function getTransactionSettings(businessIdx) {
  return async function () {
    const response = await authAxios.get(
      `/business/${businessIdx}/transaction-settings/`
    );
    return response.data;
  };
}

function updateTransactionSettings(businessIdx) {
  return async (payload) => {
    const response = await authAxios.patch(
      `/business/${businessIdx}/transaction-settings/`,
      payload
    );
    return response.data;
  };
}

export { getTransactionSettings, updateTransactionSettings };
