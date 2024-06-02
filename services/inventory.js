import { authAxios } from "@/lib/axios";

function getInventoryItemList(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/inventory-items/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}

function getAllInventoryCategories(params) {
  return async () => {
    const response = await authAxios.get(
      "/inventory-categories/search-categories/",
      {
        params,
      }
    );
    return response.data;
  };
}

async function getInventoryTransactionList({ id, params }) {
  console.log("id", id, params);
  const response = await authAxios.get(`/inventory-items/${id}/transactions/`, {
    params,
  });
  return response.data;
}

function getAllInventoryUnits(params) {
  return async () => {
    const response = await authAxios.get("/inventory-units/search-units/", {
      params,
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

function addReduceStock(id) {
  return async (formData) => {
    const response = await authAxios.post(
      `/inventory-items/${id}/add-reduce-stock/`,
      formData
    );
    return response.data;
  };
}

function deleteInventoryItem(id) {
  return async () => {
    const response = await authAxios.delete(`/inventory-items/${id}/`);
    return response.data;
  };
}

//serial numbers
function getInventorySerialNumberList(params) {
  console.log("params");
  return async () => {
    const response = await authAxios.get(`/inventory-serial-numbers/`, {
      params,
    });
    return response.data;
  };
}

function updateSerialNumber(id) {
  return async (formData) => {
    const response = await authAxios.patch(
      `/inventory-serial-numbers/${id}/`,
      formData
    );
    return response.data;
  };
}

function deleteInventorySerialNumber(id) {
  return async () => {
    const response = await authAxios.delete(`/inventory-serial-numbers/${id}/`);
    return response.data;
  };
}
function reduceSerialNumber(id) {
  return async (formData) => {
    const response = await authAxios.delete(
      `/inventory-serial-numbers/${id}/`,
      formData
    );
    return response.data;
  };
}

export {
  getInventoryItemList,
  getAllInventoryCategories,
  getAllInventoryUnits,
  getInventoryTransactionList,
  postInventoryItem,
  getInventoryItemDetail,
  updateInventoryItem,
  deleteInventoryItem,
  getInventorySerialNumberList,
  addReduceStock,
  updateSerialNumber,
  deleteInventorySerialNumber,
  reduceSerialNumber,
};
