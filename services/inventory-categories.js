import { authAxios } from "@/lib/axios";

function getPaginatedInventoryCategories(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/inventory-categories/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}
function getInventoryCategoriesDetail(idx) {
  return async () => {
    const response = await authAxios.get(`/inventory-categories/${idx}/`);
    return response.data;
  };
}
async function createInventoryCategory(payload) {
  const response = await authAxios.post("/inventory-categories/", payload);
  return response.data;
}
async function updateInventoryCategory({ idx, ...payload }) {
  const response = await authAxios.patch(
    `/inventory-categories/${idx}/`,
    payload
  );
  return response.data;
}
async function deleteInventoryCategory(idx) {
  const response = await authAxios.delete(`/inventory-categories/${idx}/`);
  return response.data;
}

export {
  getPaginatedInventoryCategories,
  getInventoryCategoriesDetail,
  createInventoryCategory,
  updateInventoryCategory,
  deleteInventoryCategory,
};
