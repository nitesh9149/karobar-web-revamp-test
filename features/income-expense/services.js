import { authAxios } from "@/lib/axios";

function getIncomeExpenseCategories(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/income-expense-categories/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}

function getAllIncomeExpenseCategories(params) {
  return async () => {
    const response = await authAxios.get(
      "/income-expense-categories/search-categories/",
      {
        params,
      },
    );
    return response.data;
  };
}

async function createIncomeExpenseCategory(payload) {
  const response = await authAxios.post("/income-expense-categories/", payload);
  return response.data;
}
async function updateIncomeExpenseCategory({ idx, ...payload }) {
  const response = await authAxios.patch(
    `/income-expense-categories/${idx}/`,
    payload,
  );
  return response.data;
}
async function deleteIncomeExpenseCategory(idx) {
  const response = await authAxios.delete(`/income-expense-categories/${idx}/`);
  return response.data;
}

function getIncomeExpenseTransactionOverview(params) {
  return async () => {
    const response = await authAxios.get("/reports/income-expense-overview/", {
      params: { ...params },
    });
    return response.data;
  };
}
function getIncomeExpenseCategoryOverview(params) {
  return async () => {
    const response = await authAxios.get(
      "/reports/income-expense-category-overview/",
      {
        params: { ...params },
      },
    );
    return response.data;
  };
}
async function createIncomeExpense(formData) {
  const response = await authAxios.post("/income-expense/", formData);
  return response.data;
}
function updateIncomeExpense(idx) {
  return async (formData) => {
    const response = await authAxios.patch(`/income-expense/${idx}/`, formData);
    return response.data;
  };
}
async function deleteIncomeExpense(idx) {
  const response = await authAxios.delete(`/income-expense/${idx}/`);
  return response.data;
}

async function createPartyWiseExpense(formData) {
  const response = await authAxios.post("/party-wise-expense/", formData);
  return response.data;
}
function updatePartyWiseExpense(idx) {
  return async (formData) => {
    const response = await authAxios.patch(
      `/party-wise-expense/${idx}/`,
      formData,
    );
    return response.data;
  };
}
async function deletePartyWiseExpense(idx) {
  const response = await authAxios.delete(`/party-wise-expense/${idx}/`);
  return response.data;
}
export {
  getIncomeExpenseCategories,
  getAllIncomeExpenseCategories,
  createIncomeExpenseCategory,
  getIncomeExpenseTransactionOverview,
  getIncomeExpenseCategoryOverview,
  updateIncomeExpenseCategory,
  deleteIncomeExpenseCategory,
  createIncomeExpense,
  updateIncomeExpense,
  deleteIncomeExpense,
  createPartyWiseExpense,
  updatePartyWiseExpense,
  deletePartyWiseExpense,
};
