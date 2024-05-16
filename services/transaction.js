import { authAxios } from "@/lib/axios";

function getTransactions(params) {
  return async () => {
    const response = await authAxios.get(`/transactions/`, { params });
    return response.data;
  };
}

export { getTransactions };
