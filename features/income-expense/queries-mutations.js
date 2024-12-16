import { useInvalidateAllQueriesRelatedToTransaction } from "@/features/transaction/queries-mutations";
import {
  createIncomeExpense,
  createIncomeExpenseCategory,
  deleteIncomeExpense,
  deleteIncomeExpenseCategory,
  getIncomeExpenseCategories,
  updateIncomeExpense,
  updateIncomeExpenseCategory,
  getAllIncomeExpenseCategories,
  getIncomeExpenseTransactionOverview,
  getIncomeExpenseCategoryOverview,
} from "./services";
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import mixpanel from "@/lib/mixpanel";

const incomeExpenseKeys = {
  all: ["business", "income-expense"],
  categoryLists: () => [...incomeExpenseKeys.all, "category", "list"],
  infiniteCategoryLists: () => [
    ...incomeExpenseKeys.categoryLists(),
    "infinite",
  ],
  categoryDetails: () => [...incomeExpenseKeys.all, "category", "detail"],
  categoryList: (filters) => [
    ...incomeExpenseKeys.categoryLists(),
    { filters },
  ],
  infiniteCategoryList: (filters) => [
    ...incomeExpenseKeys.infiniteCategoryLists(),
    filters,
  ],
  categoryDetail: (id) => [...incomeExpenseKeys.categoryDetails(), id],
};

function useIncomeExpenseCategories({ params, options } = {}) {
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

function useIncomeExpenseTransactionsOverview(params) {
  return useQuery({
    queryKey: ["income-expense-transactions", "overview", params],
    queryFn: getIncomeExpenseTransactionOverview(params),
  });
}

function useIncomeExpenseCategoriesOverview(params) {
  return useQuery({
    queryKey: ["income-expense-category", "overview", params],
    queryFn: getIncomeExpenseCategoryOverview(params),
  });
}

// mutations
function useCreateOrUpdateIncomeExpenseCategory({
  mode = "add",
  onSuccess,
  onError,
}) {
  const editMode = mode === "edit";
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: editMode
      ? updateIncomeExpenseCategory
      : createIncomeExpenseCategory,

    onSuccess: (data) => {
      if (!editMode) {
        mixpanel.trackCreateCategory({ type: data.type, name: data.name });
      }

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
  { editMode = false, invalidateSerialNumbers = true, onSuccess, onError }
) {
  const invalidateQueriesRelatedToTransaction =
    useInvalidateAllQueriesRelatedToTransaction({
      invalidateSerialNumbers,
    });
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: editMode ? updateIncomeExpense(expenseId) : createIncomeExpense,
    onSuccess(data) {
      if (!editMode) {
        mixpanel.trackCreateTransaction({
          type: data.type,
          category: data.category,
          note: Boolean(data.note),
          amount: data.total_amount,
        });
      }

      invalidateQueriesRelatedToTransaction();
      queryClient.invalidateQueries({
        queryKey: ["bill-gallery", "detail"],
      });
      onSuccess?.(data);
    },
    onError: (error) => {
      onError?.(error);
    },
  });
}

function useDeleteIncomeExpense({
  onSuccess,
  invalidateSerialNumbers = false,
}) {
  const invalidateQueriesRelatedToTransaction =
    useInvalidateAllQueriesRelatedToTransaction({
      invalidateSerialNumbers,
    });

  return useMutation({
    mutationFn: deleteIncomeExpense,
    onSuccess: (data) => {
      console.log({ data });
      invalidateQueriesRelatedToTransaction();
      onSuccess?.(data);
    },
  });
}
export {
  useIncomeExpenseCategories,
  useAllIncomeExpenseCategories,
  useIncomeExpenseTransactionsOverview,
  useIncomeExpenseCategoriesOverview,
  useCreateOrUpdateIncomeExpenseCategory,
  useDeleteIncomeExpenseCategory,
  useCreateOrUpdateIncomeExpense,
  useDeleteIncomeExpense,
  incomeExpenseKeys,
};
