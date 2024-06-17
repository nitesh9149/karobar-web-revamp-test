import { authAxios } from "@/lib/axios";

async function getTransactions(params) {
  const response = await authAxios.get(`/transactions/`, { params });
  return response.data;
}

function getTransactionList(params) {
  return async ({ pageParam }) => {
    console.log("params", params, pageParam);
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
