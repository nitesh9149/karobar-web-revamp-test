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

function getAllInventoryBatches(idx) {
  return async () => {
    const response = await authAxios.get(`/inventory-items/${idx}/batches/`);
    return response.data;
  };
}

function getInventoryTransactionList(id, params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get(
      `/inventory-items/${id}/transactions/`,
      {
        params: { page: pageParam, ...params },
      }
    );
    return response.data;
  };
}

function getInventoryBatchList(params) {
  return async () => {
    const response = await authAxios.get(`/inventory-batches/`, {
      params,
    });
    return response.data;
  };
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

async function checkItemError(formData) {
  const response = await authAxios.post(`/inventory-items/`, formData, {
    params: { check_input_error: true },
  });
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

async function UpdateItemStock({ id, ...payload }) {
  const response = await authAxios.patch(
    `/inventory-items/transactions/${id}/`,
    payload
  );
  return response.data;
}

function deleteInventoryItem(id) {
  return async () => {
    const response = await authAxios.delete(`/inventory-items/${id}/`);
    return response.data;
  };
}

async function deleteItemTransaction(idx) {
  const response = await authAxios.delete(
    `/inventory-items/transactions/${idx}/`
  );
  return response.data;
}

//serial numbers
function getInventorySerialNumberList(params) {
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
function reduceSerialNumber() {
  return async (formData) => {
    const response = await authAxios.post(
      `/inventory-serial-numbers/reduce-stock/`,
      formData
    );
    return response.data;
  };
}

//batches
function updateInventoryBatches(id) {
  return async (formData) => {
    const response = await authAxios.patch(
      `/inventory-batches/${id}/`,
      formData
    );
    return response.data;
  };
}

//recycle bin
function getDeletedItemsList(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/inventory-items/deleted-items/", {
      params,
    });
    return response.data;
  };
}

function restoreItem() {
  return async (id) => {
    const response = await authAxios.get(`/inventory-items/${id}/restore/`);
    return response.data;
  };
}

function deleteItemPermanently() {
  return async (params) => {
    const response = await authAxios.post(
      `/inventory-items/delete-permanently/`,
      { ...params }
    );
    return response.data;
  };
}

export {
  getInventoryItemList,
  getAllInventoryCategories,
  getInventoryBatchList,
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
  updateInventoryBatches,
  getAllInventoryBatches,
  checkItemError,
  getDeletedItemsList,
  restoreItem,
  deleteItemPermanently,
  deleteItemTransaction,
  UpdateItemStock,
};
