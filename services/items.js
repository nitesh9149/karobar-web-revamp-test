import { authAxios } from "@/lib/axios";

async function getItemSampleData() {
  const response = await authAxios.get(`/item-bulk-create/v2/`);
  return response.data;
}

function itemBulkCreate(params) {
  return async (payload) => {
    const response = await authAxios.post(`/item-bulk-create/v2/`, payload, {
      params,
    });
    return response.data;
  };
}

export { getItemSampleData, itemBulkCreate };
