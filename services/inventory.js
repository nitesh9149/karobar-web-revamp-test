import { authAxios } from "@/lib/axios";

function getInventoryItemList(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/inventory-items/", {
      params: { ...params, page: pageParam },
    });
    return response.data;
  };
}

function getInventoryItemSearchList(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/inventory-items/search-items/", {
      params: { ...params, page: pageParam },
    });
    return response.data;
  };
}

function getInventoryReportsOverview(params) {
  return async () => {
    const response = await authAxios.get(`/reports/stock-summary-overview/`, {
      params: { ...params },
    });
    return response.data;
  };
}

function getInventoryItemDetail(idx) {
  return async () => {
    const response = await authAxios.get(`/inventory-items/${idx}/`);
    return response.data;
  };
}

async function createInventoryItem({ formData }) {
  const response = await authAxios.post(`/inventory-items/`, formData);
  return response.data;
}

function updateInventoryItem(idx) {
  return async ({ formData, params }) => {
    const response = await authAxios.patch(
      `/inventory-items/${idx}/`,
      formData,
      { params },
    );
    return response.data;
  };
}

async function deleteInventoryItem(idx) {
  const response = await authAxios.delete(`/inventory-items/${idx}/`);
  return response.data;
}

function getAllInventoryCategories(params) {
  return async () => {
    const response = await authAxios.get(
      "/inventory-categories/search-categories/",
      {
        params,
      },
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

function getInventoryTransactionList({ itemId, ...params }) {
  return async ({ pageParam }) => {
    const response = await authAxios.get(
      `/inventory-items/${itemId}/transactions/`,
      {
        params: { ...params, page: pageParam },
      },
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

async function getAllInventoryUnits() {
  const response = await authAxios.get("/inventory-units/search-units/");
  return response.data;
}

async function checkItemError(formData) {
  const response = await authAxios.post(`/inventory-items/`, formData, {
    params: { check_input_error: true },
  });
  return response.data;
}

function addReduceStock(id) {
  return async (formData) => {
    const response = await authAxios.post(
      `/inventory-items/${id}/add-reduce-stock/`,
      formData,
    );
    return response.data;
  };
}

async function updateItemStock({ id, ...payload }) {
  const response = await authAxios.patch(
    `/inventory-items/transactions/${id}/`,
    payload,
  );
  return response.data;
}

async function deleteItemTransaction(idx) {
  const response = await authAxios.delete(
    `/inventory-items/transactions/${idx}/`,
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
      formData,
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
      formData,
    );
    return response.data;
  };
}

//batches
function updateInventoryBatches(id) {
  return async (formData) => {
    const response = await authAxios.patch(
      `/inventory-batches/${id}/`,
      formData,
    );
    return response.data;
  };
}

//recycle bin
async function getDeletedItemsList(params) {
  const response = await authAxios.get("/inventory-items/deleted-items/", {
    params,
  });
  return response.data;
}

async function restoreItem(idx) {
  const response = await authAxios.get(`/inventory-items/${idx}/restore/`);
  return response.data;
}

async function deleteItemPermanently(params) {
  const response = await authAxios.post(
    `/inventory-items/delete-permanently/`,
    { ...params },
  );
  return response.data;
}

function getPartyWiseItemRate(idx, params) {
  return async () => {
    const response = await authAxios.get(
      `/inventory-items/${idx}/party-wise-item-rate/`,
      {
        params,
      },
    );
    return response.data;
  };
}

// barcode generation
async function getBarcodeData() {
  const response = await authAxios.get("/inventory-items/generate-barcode/");
  return response.data;
}

async function getInventoryItemSearch(params) {
  const response = await authAxios.get("/inventory-items/search-items/", {
    params,
  });
  return response.data;
}

export {
  getInventoryItemList,
  getInventoryReportsOverview,
  getAllInventoryCategories,
  getInventoryBatchList,
  getAllInventoryUnits,
  getInventoryTransactionList,
  createInventoryItem,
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
  updateItemStock,
  getInventoryItemSearchList,
  getPartyWiseItemRate,
  getBarcodeData,
  getInventoryItemSearch,
};
