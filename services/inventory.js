import { authAxios } from "@/lib/axios";

function getInventoryItemList(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/inventory-items/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}

function getInventoryItemDetail(id) {
  return async () => {
    const response = await authAxios.get(`/inventory-items/${id}/`);
    return response.data;
  };
}

async function postInventoryItem(formData) {
  const response = await authAxios.post(`/inventory-items/`, formData);
  return response.data;
}

function updateInventoryItem(id) {
  return async (formData) => {
    const response = await authAxios.patch(`/inventory-items/${id}/`, formData);
    return response.data;
  };
}

function deleteInventoryItem(id) {
  return async () => {
    const response = await authAxios.delete(`/inventory-items/${id}/`);
    return response.data;
  };
}

export {
  getInventoryItemList,
  postInventoryItem,
  getInventoryItemDetail,
  updateInventoryItem,
  deleteInventoryItem,
};
