import { authAxios } from "@/lib/axios";

async function getPaymentAccounts() {
  const response = await authAxios.get("/business-accounts/search-accounts/");
  return response.data;
}

async function getPaginatedPaymentAccounts({ pageParam }) {
  const response = await authAxios.get("/business-accounts/", {
    params: {
      page: pageParam,
    },
  });
  return response.data;
}

async function getPaymentAccountDetail(accountId) {
  const response = await authAxios.get(`/business-accounts/${accountId}/`);
  return response.data;
}

async function createPaymentAccount(payload) {
  const response = await authAxios.post("/business-accounts/", payload);
  return response.data;
}

async function updatePaymentAccount({ accountId, ...payload }) {
  const response = await authAxios.patch(
    `/business-accounts/${accountId}/`,
    payload,
  );
  return response.data;
}

async function deletePaymentAccount(accountId) {
  const response = await authAxios.delete(`/business-accounts/${accountId}/`);
  return response.data;
}

async function adjustBalance(payload) {
  try {
    const response = await authAxios.post(
      "/business-accounts/adjust-balance/",
      payload,
    );
    console.log({ response });
    return response.data;
  } catch (error) {
    console.log({ error });
  }
}

async function transferBalance(payload) {
  const response = await authAxios.post(
    "/business-accounts/transfer-balance/",
    payload,
  );
  return response.data;
}

export {
  getPaymentAccounts,
  getPaginatedPaymentAccounts,
  getPaymentAccountDetail,
  deletePaymentAccount,
  updatePaymentAccount,
  createPaymentAccount,
  adjustBalance,
  transferBalance,
};
