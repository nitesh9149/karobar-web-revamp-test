import { authAxios } from "@/lib/axios";

async function getItemSampleData() {
  const response = await authAxios.get(`/item-bulk-create/`);
  return response.data;
}

function itemBulkCreate(params) {
  return async (payload) => {
    const response = await authAxios.post(`/item-bulk-create/`, payload, {
      params,
    });
    return response.data;
  };
}

export { getItemSampleData, itemBulkCreate };
