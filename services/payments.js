import { authAxios } from "@/lib/axios";

async function postPayment(formData) {
  const response = await authAxios.post(`/payments/`, formData);
  return response.data;
}

function updatePayment(id) {
  return async (formData) => {
    const response = await authAxios.patch(`/payments/${id}/`, formData);
    return response.data;
  };
}

function deletePayment(id) {
  return async () => {
    const response = await authAxios.delete(`/payments/${id}/`);
    return response.data;
  };
}

export { postPayment, updatePayment, deletePayment };
