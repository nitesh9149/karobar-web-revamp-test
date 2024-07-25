import { useBusiness } from "@/context/business";
import { paymentAccountKeys } from "@/features/payment-accounts/queries-mutations";
import { transactionKeys } from "@/features/transaction/queries-mutations";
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

const incomeExpenseKeys = {
  all: ["business", "transaction"],

  lists: () => [...incomeExpenseKeys.all, "list"],
  infiniteLists: () => [...incomeExpenseKeys.lists(), "infinite"],
  categoryLists: () => [...incomeExpenseKeys.all, "category", "list"],
  infiniteCategoryLists: () => [
    ...incomeExpenseKeys.categoryLists(),
    "infinite",
  ],
  categoryDetails: () => [...incomeExpenseKeys.all, "category", "detail"],

  list: (filters) => [...incomeExpenseKeys.lists(), { filters }],
  infiniteList: (filters) => [
    ...incomeExpenseKeys.infiniteLists(),
    { filters },
  ],
  categoryList: (filters) => [
    ...incomeExpenseKeys.categoryLists(),
    { filters },
  ],
  infiniteCategoryList: (filters) => [
    ...incomeExpenseKeys.infiniteCategoryLists(),
    filters,
  ],
  categoryDetail: (id) => [...incomeExpenseKeys.categoryDetails(), id],

  details: () => [...incomeExpenseKeys.all, "detail"],
  detail: (id) => [...incomeExpenseKeys.details(), id],
};

function useIncomeExpenseCategories({ params, options }) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: incomeExpenseKeys.infiniteCategoryList(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    placeholderData: keepPreviousData,
    queryFn: getIncomeExpenseCategories(params),
    ...options,
  });
}

function useAllIncomeExpenseCategories({ params } = {}) {
  return useQuery({
    queryKey: incomeExpenseKeys.categoryList(params),
    placeholderData: keepPreviousData,
    queryFn: getAllIncomeExpenseCategories(params),
  });
}

function useIncomeExpenseCategoriesDetail(idx) {
  return useQuery({
    queryKey: incomeExpenseKeys.categoryDetail(idx),
    enabled: idx ? true : false,
    queryFn: getIncomeExpenseCategoriesDetail(idx),
  });
}
function useIncomeExpenseTransactions({ params, options }) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: incomeExpenseKeys.infiniteList(params),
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
  return useMutation({
    mutationFn:
      mode === "edit"
        ? updateIncomeExpenseCategory
        : createIncomeExpenseCategory,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: incomeExpenseKeys.categoryLists(),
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
      queryClient.invalidateQueries({
        queryKey: incomeExpenseKeys.categoryLists(),
      });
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
  return useMutation({
    mutationFn:
      mode === "Edit" ? updateIncomeExpense(expenseId) : createIncomeExpense,
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: incomeExpenseKeys.infiniteLists(),
      });

      queryClient.invalidateQueries({
        queryKey: transactionKeys.serialNumbers(),
      });
      queryClient.invalidateQueries({ queryKey: paymentAccountKeys.lists() });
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
      queryClient.invalidateQueries({
        queryKey: incomeExpenseKeys.infiniteLists(),
      });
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
