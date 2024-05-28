import { authAxios } from "@/lib/axios";

function getIncomeExpenseCategories(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/income-expense-categories/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}
function getExpenseCategoriesDetail(idx) {
  return async () => {
    const response = await authAxios.get(`/income-expense-categories/${idx}/`);
    return response.data;
  };
}
async function createExpenseCategory(payload) {
  const response = await authAxios.post("/income-expense-categories/", payload);
  return response.data;
}
async function updateExpenseCategory({ idx, ...payload }) {
  const response = await authAxios.patch(
    `/income-expense-categories/${idx}/`,
    payload
  );
  return response.data;
}
async function deleteExpenseCategory(idx) {
  const response = await authAxios.delete(`/income-expense-categories/${idx}/`);
  return response.data;
}
async function createExpense(formData) {
  const response = await authAxios.post("/income-expense/", formData);
  return response.data;
}
function updateExpense(idx) {
  return async (formData) => {
    const response = await authAxios.patch(`/income-expense/${idx}/`, formData);
    return response.data;
  };
}
async function deleteExpense(idx) {
  const response = await authAxios.delete(`/income-expense/${idx}/`);
  return response.data;
}
export {
  getIncomeExpenseCategories,
  getExpenseCategoriesDetail,
  createExpenseCategory,
  updateExpenseCategory,
  deleteExpenseCategory,
  createExpense,
  updateExpense,
  deleteExpense,
};
