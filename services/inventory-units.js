const { authAxios } = require("@/lib/axios");

function getInventoryUnitList(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/inventory-units/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}

function getInventoryUnitDetail(idx) {
  return async () => {
    const response = await authAxios.get(`/inventory-units/${idx}/`);
    return response.data;
  };
}

async function createInventoryUnit(formData) {
  const response = await authAxios.post(`/inventory-units/`, formData);
  return response.data;
}

function updateInventoryUnit(idx) {
  return async (formData) => {
    const response = await authAxios.patch(
      `/inventory-units/${idx}/`,
      formData
    );
    return response.data;
  };
}

function deleteInventoryUnit(idx) {
  return async (payload) => {
    const response = await authAxios.delete(
      `/inventory-units/${idx}/`,
      payload
    );
    return response.data;
  };
}

export {
  getInventoryUnitList,
  getInventoryUnitDetail,
  createInventoryUnit,
  updateInventoryUnit,
  deleteInventoryUnit,
};
