import { authAxios } from "@/lib/axios";

function getTransactions(params = {}) {
  return async ({ pageParam }) => {
    let queryString = `page=${pageParam}`;

    for (const [key, value] of Object.entries(params)) {
      if (value === null || value === "" || value === undefined) {
        continue;
      }

      if (Array.isArray(value)) {
        // Add each item in the array as a separate query parameter
        value.forEach((item) => {
          if (item !== null && item !== "") {
            queryString += `&${encodeURIComponent(key)}=${encodeURIComponent(
              item,
            )}`;
          }
        });
      } else {
        // Add other parameters normally
        queryString += `&${encodeURIComponent(key)}=${encodeURIComponent(
          value,
        )}`;
      }
    }

    const response = await authAxios.get(`/transactions/?${queryString}`);
    return response.data;
  };
}

async function getGlobalSearchTransactions(params) {
  const response = await authAxios.get("/transactions/global-search/", {
    params,
  });
  return response.data;
}

function getTransactionReportsOverview({ type, ...params }) {
  return async () => {
    const response = await authAxios.get(`/reports/${type}/`, {
      params: { ...params },
    });
    return response.data;
  };
}

function getAllTransactionReportsOverview(params) {
  return async () => {
    const response = await authAxios.get(
      "/reports/all-transactions-overview/",
      {
        params,
      },
    );
    return response.data;
  };
}
function getDaybookReportsOverview(params) {
  return async () => {
    const response = await authAxios.get("/reports/day-book/", {
      params,
    });
    return response.data;
  };
}

function getDeletedTransactionList({ type, ...params }) {
  return async ({ pageParam }) => {
    const searchParams = new URLSearchParams({ page: pageParam, ...params });
    if (Array.isArray(type)) {
      type.forEach((t) => searchParams.append("type", t));
    } else if (typeof type === "string") {
      searchParams.append("type", type);
    }
    const response = await authAxios.get(
      `/transactions/deleted-transactions/?${searchParams.toString()}`,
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

function restoreTransaction() {
  return async (id) => {
    const response = await authAxios.get(`/transactions/${id}/restore/`);
    return response.data;
  };
}

function deleteTransactionPermanently() {
  return async (params) => {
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

async function addPrefix(params) {
  const response = await authAxios.post(
    `/transactions/create-serial-number-prefix/`,
    {
      ...params,
    },
  );
  return response.data;
}

async function deletePrefix(params) {
  const response = await authAxios.post(
    `/transactions/create-serial-number-prefix/?delete=true`,
    {
      ...params,
    },
  );
  return response.data;
}

async function updateTransaction({ idx, ...payload }) {
  const response = await authAxios.patch(
    `/business-accounts/transactions/${idx}/`,
    payload,
  );
  return response.data;
}

async function deleteTransaction(idx) {
  const response = await authAxios.delete(
    `/business-accounts/transactions/${idx}/`,
  );
  return response.data;
}

export {
  getGlobalSearchTransactions,
  getTransactions,
  getSerialNumbers,
  addPrefix,
  deletePrefix,
  getTransactionDetail,
  getDeletedTransactionList,
  restoreTransaction,
  updateTransaction,
  deleteTransaction,
  deleteTransactionPermanently,
  getTransactionReportsOverview,
  getAllTransactionReportsOverview,
  getDaybookReportsOverview,
};
