import { authAxios } from "@/lib/axios";

function getTransactionList(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/transactions/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}

function getTransactionDetail(id) {
  return async () => {
    const response = await authAxios.get(`/transactions/${id}/`);
    return response.data;
  };
}

function getTransactions(params) {
  return async () => {
    const response = await authAxios.get(`/transactions/`, { params });
    return response.data;
  };
}

async function getSerialNumbers() {
  const response = await authAxios.get("/transactions/last-serial-numbers/");
  return response.data.meta;
}

export {
  getTransactionList,
  getTransactions,
  getSerialNumbers,
  getTransactionDetail,
};
