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

function getDeletedTransactionList({ type, ...params }) {
  return async ({ pageParam }) => {
    const searchParams = new URLSearchParams({ page: pageParam, ...params });
    type.forEach((t) => searchParams.append("type", t));
    const response = await authAxios.get(
      `/transactions/deleted-transactions/?${searchParams.toString()}`
    );
    return response.data;
  };
}

function getTransactionDetail(id) {
  return async () => {
    const response = await authAxios.get(`/transactions/${id}/`);
    return response.data;
  };
}

function restoreTransaction(id) {
  return async () => {
    const response = await authAxios.get(`/transactions/${id}/restore/`);
    return response.data;
  };
}

function deleteTransactionPermanently(params) {
  return async () => {
    const response = await authAxios.post(`/transactions/permanently-delete/`, {
      ...params,
    });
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
  getDeletedTransactionList,
  restoreTransaction,
  deleteTransactionPermanently,
};
