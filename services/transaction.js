import { authAxios } from "@/lib/axios";

async function getTransactions(params) {
  const response = await authAxios.get(`/transactions/`, { params });
  return response.data;
}

export { getTransactions };
