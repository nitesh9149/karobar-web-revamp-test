import { authAxios } from "@/lib/axios";

async function createSales(formData) {
  const response = await authAxios.post(`/sales/`, formData);
  return response.data;
}

function updateSales(idx) {
  return async (formData) => {
    const response = await authAxios.patch(`/sales/${idx}/`, formData);
    return response.data;
  };
}

async function deleteSales(idx) {
  const response = await authAxios.delete(`/sales/${idx}/`);
  return response.data;
}

export { createSales, updateSales, deleteSales };
