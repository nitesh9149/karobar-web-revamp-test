import { useBusiness } from "@/context/business";
import {
  createIncomeExpense,
  createIncomeExpenseCategory,
  deleteIncomeExpense,
  deleteIncomeExpenseCategory,
  getIncomeExpenseCategoriesDetail,
  getIncomeExpenseCategories,
  updateIncomeExpense,
  updateIncomeExpenseCategory,
  getAllIncomeExpenseCategories,
  getIncomeExpenseTransaction,
  getIncomeExpenseTransactionOverview,
  getIncomeExpenseCategoryOverview,
} from "@/services/income-expense";
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { paymentAccountKeys } from "./payment";
import { transactionKeys } from "./transactions";

function useIncomeExpenseCategories({ params, options }) {
  const {
    business: { business },
  } = useBusiness();
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: ["expense-categories", "list", business.idx, params],
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    placeholderData: keepPreviousData,
    queryFn: getIncomeExpenseCategories(params),
    ...options,
  });
}

function useAllIncomeExpenseCategories({ params } = {}) {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["expense-categories", "all", business.idx, params],
    placeholderData: keepPreviousData,
    queryFn: getAllIncomeExpenseCategories(params),
  });
}

function useIncomeExpenseCategoriesDetail(idx) {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["expense-category-detail", business.idx, idx],
    enabled: idx ? true : false,
    queryFn: getIncomeExpenseCategoriesDetail(idx),
  });
}
function useIncomeExpenseTransactions({ params, options }) {
  const {
    business: { business },
  } = useBusiness();
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: ["income-expense-transactions", "list", business.idx, params],
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    queryFn: getIncomeExpenseTransaction(params),
    ...options,
  });
}
function useIncomeExpenseTransactionsOverview(params) {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["income-expense-transactions", "overview", business.idx, params],
    queryFn: getIncomeExpenseTransactionOverview(params),
  });
}
function useIncomeExpenseCategoriesOverview(params) {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["income-expense-category", "overview", business.idx, params],
    queryFn: getIncomeExpenseCategoryOverview(params),
  });
}
// mutations
function useCreateOrUpdateIncomeExpenseCategory({
  mode = "add",
  onSuccess,
  onError,
}) {
  const queryClient = useQueryClient();
  const {
    business: { business },
  } = useBusiness();
  return useMutation({
    mutationFn:
      mode === "edit"
        ? updateIncomeExpenseCategory
        : createIncomeExpenseCategory,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["expense-categories"],
      });
      mode === "edit" &&
        queryClient.invalidateQueries({
          queryKey: ["expense-category-detail", business.idx, data.idx],
        });
      onSuccess?.(data);
    },

    onError: (error) => {
      onError?.(error);
    },
  });
}

function useDeleteIncomeExpenseCategory({ onSuccess, onError }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteIncomeExpenseCategory,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["expense-categories"] });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError(errorResponse);
    },
  });
}
function useCreateOrUpdateIncomeExpense(
  expenseId,
  { mode = "Add", onSuccess, onError }
) {
  const queryClient = useQueryClient();
  const {
    business: { business },
  } = useBusiness();
  return useMutation({
    mutationFn:
      mode === "Edit" ? updateIncomeExpense(expenseId) : createIncomeExpense,
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["transaction", "list", "infinite", business.idx],
      });
      queryClient.invalidateQueries({
        queryKey: ["expense-categories"],
      });
      queryClient.invalidateQueries({
        queryKey: ["expense-category-detail"],
      });
      queryClient.invalidateQueries({
        queryKey: ["detail"],
      });
      queryClient.invalidateQueries({
        queryKey: ["serial", "numbers", business.idx],
      });
      queryClient.invalidateQueries({
        queryKey: ["payment-account"],
      });
      onSuccess?.(data);
    },
    onError: (error) => {
      onError?.(error);
    },
  });
}

function useDeleteIncomeExpense({ onSuccess }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteIncomeExpense,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["expense-categories"] });
      queryClient.invalidateQueries({ queryKey: transactionKeys.lists() });
      queryClient.invalidateQueries({ queryKey: ["expense-category-detail"] });
      queryClient.invalidateQueries({ queryKey: paymentAccountKeys.lists() });
      onSuccess?.(data);
    },
  });
}
export {
  useIncomeExpenseCategories,
  useAllIncomeExpenseCategories,
  useIncomeExpenseCategoriesDetail,
  useIncomeExpenseTransactions,
  useIncomeExpenseTransactionsOverview,
  useIncomeExpenseCategoriesOverview,
  useCreateOrUpdateIncomeExpenseCategory,
  useDeleteIncomeExpenseCategory,
  useCreateOrUpdateIncomeExpense,
  useDeleteIncomeExpense,
};
