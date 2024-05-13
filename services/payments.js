import { authAxios } from "@/lib/axios";

async function postPayment(formData) {
  const response = await authAxios.post(`/payments/`, formData);
  return response.data;
}

async function updatePayment({ id, formData }) {
  const response = await authAxios.patch(`/payments/${id}/`, formData);
  return response.data;
}

async function deletePayment(id) {
  const response = await authAxios.delete(`/payments/${id}/`);
  return response.data;
}

export { postPayment, updatePayment, deletePayment };
