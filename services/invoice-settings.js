import { authAxios } from "@/lib/axios";

function getInvoiceSettings(businessIdx) {
  return async function () {
    const response = await authAxios.get(
      `/business/${businessIdx}/invoice-settings/`
    );
    return response.data;
  };
}

function updateInvoiceSettings(businessIdx) {
  return async (payload) => {
    const response = await authAxios.patch(
      `/business/${businessIdx}/invoice-settings/`,
      payload
    );
    return response.data;
  };
}

export { getInvoiceSettings, updateInvoiceSettings };
