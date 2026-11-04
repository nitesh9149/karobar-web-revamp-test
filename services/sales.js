import { authAxios } from "@/lib/axios";

async function createSales(formData) {
  const response = await authAxios.post(`/sales-v2/`, formData);
  return response.data;
}

function updateSales(idx) {
  return async (formData) => {
    const response = await authAxios.patch(`/sales-v2/${idx}/`, formData);
    return response.data;
  };
}

async function deleteSales(idx) {
  const response = await authAxios.delete(`/sales-v2/${idx}/`);
  return response.data;
}

async function createQuotation(formData) {
  const response = await authAxios.post(`/quotation-v2/`, formData);
  return response.data;
}

function updateQuotation(idx) {
  return async (formData) => {
    const response = await authAxios.patch(`/quotation-v2/${idx}/`, formData);
    return response.data;
  };
}

async function deleteQuotation(idx) {
  const response = await authAxios.delete(`/quotation-v2/${idx}/`);
  return response.data;
}

async function createPurchase(formData) {
  const response = await authAxios.post(`/purchase-v2/`, formData);
  return response.data;
}

function updatePurchase(idx) {
  return async (formData) => {
    const response = await authAxios.patch(`/purchase-v2/${idx}/`, formData);
    return response.data;
  };
}

async function deletePurchase(idx) {
  const response = await authAxios.delete(`/purchase-v2/${idx}/`);
  return response.data;
}

export {
  createSales,
  updateSales,
  deleteSales,
  createQuotation,
  updateQuotation,
  deleteQuotation,
  createPurchase,
  updatePurchase,
  deletePurchase,
};
