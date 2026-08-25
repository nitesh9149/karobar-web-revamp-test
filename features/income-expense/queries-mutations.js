import {
  transactionKeys,
  useInvalidateAllQueriesRelatedToTransaction,
} from "@/features/transaction/queries-mutations";
import {
  createIncomeExpense,
  createIncomeExpenseCategory,
  createPartyWiseExpense,
  deleteIncomeExpense,
  deleteIncomeExpenseCategory,
  deletePartyWiseExpense,
  getIncomeExpenseCategories,
  updateIncomeExpense,
  updateIncomeExpenseCategory,
  updatePartyWiseExpense,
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
import { usePartyWiseExpenseEnabled } from "@/hooks/use-party-wise-expense-enabled";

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
    staleTime: 1000 * 60 * 30,
    ...options,
  });
}

function useAllIncomeExpenseCategories({ params, ...options } = {}) {
  return useQuery({
    queryKey: incomeExpenseKeys.categoryList(params),
    placeholderData: keepPreviousData,
    queryFn: getAllIncomeExpenseCategories(params),
    staleTime: 1000 * 60 * 30,
    ...options,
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
  { editMode = false, invalidateSerialNumbers = true, onSuccess, onError },
) {
  const invalidateQueriesRelatedToTransaction =
    useInvalidateAllQueriesRelatedToTransaction({
      invalidateSerialNumbers,
    });
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: editMode ? updateIncomeExpense(expenseId) : createIncomeExpense,
    onSuccess(data) {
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
      invalidateQueriesRelatedToTransaction();
      onSuccess?.(data);
    },
  });
}

/**
 * @param {string} [expenseId]
 * @param {{
 *   editMode?: boolean,
 *   invalidateSerialNumbers?: boolean,
 *   onSuccess?: (data: any) => void,
 *   onError?: (error: any) => void,
 * }} [options]
 */
function useCreateOrUpdatePartyWiseExpense(
  expenseId,
  { editMode = false, invalidateSerialNumbers = true, onSuccess, onError } = {},
) {
  const invalidateQueriesRelatedToTransaction =
    useInvalidateAllQueriesRelatedToTransaction({
      invalidateSerialNumbers,
    });
  const queryClient = useQueryClient();

  // regions without party-wise expense (and personal finance anywhere) keep the
  // legacy expense shape, so those records stay on the income-expense endpoint
  const isPartyWiseExpenseEnabled = usePartyWiseExpenseEnabled();

  return useMutation({
    mutationFn: isPartyWiseExpenseEnabled
      ? editMode
        ? updatePartyWiseExpense(expenseId)
        : createPartyWiseExpense
      : editMode
        ? updateIncomeExpense(expenseId)
        : createIncomeExpense,
    onSuccess(data) {
      invalidateQueriesRelatedToTransaction();
      queryClient.invalidateQueries({
        queryKey: transactionKeys.detail(expenseId),
      });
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

/**
 * @param {{
 *   onSuccess?: (data: any) => void,
 *   onError?: (error: any) => void,
 *   invalidateSerialNumbers?: boolean,
 * }} [options]
 */
function useDeletePartyWiseExpense({
  onSuccess,
  onError,
  invalidateSerialNumbers = false,
} = {}) {
  const invalidateQueriesRelatedToTransaction =
    useInvalidateAllQueriesRelatedToTransaction({
      invalidateSerialNumbers,
    });
  const queryClient = useQueryClient();

  // see useCreateOrUpdatePartyWiseExpense: legacy records, legacy endpoint
  const isPartyWiseExpenseEnabled = usePartyWiseExpenseEnabled();

  return useMutation({
    mutationFn: isPartyWiseExpenseEnabled
      ? deletePartyWiseExpense
      : deleteIncomeExpense,
    onSuccess: (data) => {
      invalidateQueriesRelatedToTransaction();
      queryClient.invalidateQueries({
        queryKey: transactionKeys.details(),
      });
      onSuccess?.(data);
    },
    onError: (error) => {
      onError?.(error);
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
  useCreateOrUpdatePartyWiseExpense,
  useDeletePartyWiseExpense,
  incomeExpenseKeys,
};
