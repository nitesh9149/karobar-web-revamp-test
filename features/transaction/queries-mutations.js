import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  addPrefix,
  deletePrefix,
  deleteTransaction,
  deleteTransactionPermanently,
  getAllTransactionReportsOverview,
  getDaybookReportsOverview,
  getDeletedTransactionList,
  getSerialNumbers,
  getTransactionDetail,
  getTransactionReportsOverview,
  getTransactions,
  restoreTransaction,
  updatePrefix,
  updateTransaction,
} from "./services";
import { partyKeys } from "../parties/queries-mutations";
import { paymentAccountKeys } from "../payment-accounts/queries-mutations";
import { dashboardKeys } from "../dashboard/queries-mutations";
import {
  cashRelatedReportKeys,
  partyReportsKeys,
  staffReportsKeys,
  stockReportsKeys,
  transactionRelatedKeys,
} from "../reports/queries-mutations";
import { inventoryKeys } from "@/query-mutations/inventory";
import { useBusinessStore } from "@/stores/business";
import { useShallow } from "zustand/react/shallow";

// queries
const transactionKeys = {
  all: ["business", "transaction"],
  lists: () => [...transactionKeys.all, "list"],
  infiniteLists: () => [...transactionKeys.lists(), "infinite"],
  overView: () => [...transactionKeys.all, "reports", "overview"],
  salesRelatedOverview: (filters) => [...transactionKeys.overView(), filters],
  daybookOverView: (filters) => [...transactionKeys.overView(), filters],
  allTransactionsOverView: (filters) => [
    ...transactionKeys.overView(),
    { filters },
  ],

  serialNumbers: () => [...transactionKeys.all, "serial", "numbers"],

  list: (filters) => [...transactionKeys.lists(), { filters }],
  infiniteList: (filters) => [...transactionKeys.lists(), "infinite", filters],

  details: () => [...transactionKeys.all, "detail"],
  detail: (id) => [...transactionKeys.details(), id],
};

function useInfiniteTransactions({ isDefaultParams, ...params } = {}, options) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: transactionKeys.infiniteList(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    queryFn: async (args) => {
      const list = await getTransactions(params)(args);
      const hasDefaultParamsSpecified = isDefaultParams !== undefined;
      if (hasDefaultParamsSpecified) {
        return { showBalance: isDefaultParams, ...list };
      }
      return list;
    },

    placeholderData: keepPreviousData,
    ...options,
  });
}

function useDeletedTransactions(params, options) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: ["transactions", "list", "deleted", params],
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    queryFn: getDeletedTransactionList(params),
    placeholderData: keepPreviousData,
    ...options,
  });
}

function useTransactionDetail(id, options) {
  return useQuery({
    queryKey: transactionKeys.detail(id),
    queryFn: getTransactionDetail(id),
    ...options,
  });
}

function useSerialNumbers(options) {
  return useQuery({
    queryKey: transactionKeys.serialNumbers(),
    queryFn: getSerialNumbers,
    ...options,
  });
}

function useAddOrDeletePrefix({
  isDeleteApi = false,
  onSuccess,
  onError,
  ...rest
} = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: isDeleteApi ? deletePrefix : addPrefix,
    onSuccess: (data) => {
      onSuccess?.(data);
      queryClient.invalidateQueries({
        queryKey: transactionKeys.serialNumbers(),
      });
    },
    onError: (data) => {
      onError?.(data);
    },
    ...rest,
  });
}

function useUpdatePrefix({ onSuccess, onError, ...rest } = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updatePrefix,
    onSuccess: (data) => {
      onSuccess?.(data);
      queryClient.invalidateQueries({
        queryKey: transactionKeys.serialNumbers(),
      });
    },
    onError: (data) => {
      onError?.(data);
    },
    ...rest,
  });
}

function useRestoreTransaction({ onSuccess, onError } = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: restoreTransaction(),
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["transactions", "list", "deleted"],
      });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError?.(errorResponse);
    },
  });
}

function useDeleteTransactionPermanently({ onSuccess, onError } = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteTransactionPermanently(),
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["transactions", "list", "deleted"],
      });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError?.(errorResponse);
    },
  });
}

function useDeleteTransaction({ onSuccess, ...rest } = {}) {
  const invalidateAllQueriesRelatedToTransactions =
    useInvalidateAllQueriesRelatedToTransaction();
  return useMutation({
    mutationFn: deleteTransaction,
    onSuccess: (data) => {
      onSuccess?.(data);
      invalidateAllQueriesRelatedToTransactions();
    },
    ...rest,
  });
}

function useUpdateTransaction({ onSuccess, ...rest } = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateTransaction,
    onSuccess: (data) => {
      onSuccess?.(data);
      queryClient.invalidateQueries({
        queryKey: transactionKeys.infiniteLists(),
      });
      queryClient.invalidateQueries({
        queryKey: transactionKeys.serialNumbers(),
      });
    },
    ...rest,
  });
}

function useTransactionReportsOverview(params, options) {
  return useQuery({
    queryKey: transactionKeys.salesRelatedOverview(params),
    queryFn: getTransactionReportsOverview(params),
    placeholderData: keepPreviousData,
    ...options,
  });
}

function useAllTransactionReportsOverview(params, options) {
  return useQuery({
    queryKey: transactionKeys.allTransactionsOverView(params),
    queryFn: getAllTransactionReportsOverview(params),
    placeholderData: keepPreviousData,
    ...options,
  });
}

function useDaybookReportsOverview(params, options) {
  return useQuery({
    queryKey: transactionKeys.daybookOverView(params),
    queryFn: getDaybookReportsOverview(params),
    placeholderData: keepPreviousData,
    ...options,
  });
}

function useInvalidateAllQueriesRelatedToTransaction({
  invalidateSerialNumbers = true,
} = {}) {
  const queryClient = useQueryClient();
  const { inventorySettings } = useBusinessStore(
    useShallow((state) => ({
      inventorySettings: state.settings.inventorySettings,
    })),
  );
  return () => {
    queryClient.invalidateQueries({ queryKey: dashboardKeys.all });

    queryClient.invalidateQueries({ queryKey: partyKeys.lists() });
    queryClient.invalidateQueries({ queryKey: partyKeys.details() });
    queryClient.invalidateQueries({ queryKey: partyReportsKeys.all });

    queryClient.invalidateQueries({ queryKey: paymentAccountKeys.lists() });
    queryClient.invalidateQueries({ queryKey: paymentAccountKeys.details() });

    queryClient.invalidateQueries({ queryKey: inventoryKeys.all });
    queryClient.invalidateQueries({ queryKey: transactionKeys.lists() });

    queryClient.invalidateQueries({ queryKey: transactionKeys.overView() });
    queryClient.invalidateQueries({ queryKey: transactionRelatedKeys.all });
    queryClient.invalidateQueries({ queryKey: cashRelatedReportKeys.all });
    queryClient.invalidateQueries({ queryKey: staffReportsKeys.all });

    queryClient.invalidateQueries({
      queryKey: stockReportsKeys.stockDetailInfiniteList(),
    });

    queryClient.invalidateQueries({
      queryKey: ["bill-gallery", "list", "infinite"],
    });

    if (inventorySettings?.partyWiseItemRate) {
      queryClient.invalidateQueries({
        queryKey: ["inventory", "party-wise-item-rate"],
      });
    }

    if (invalidateSerialNumbers) {
      queryClient.invalidateQueries({
        queryKey: transactionKeys.serialNumbers(),
      });
    }
  };
}

export {
  transactionKeys,
  useInfiniteTransactions,
  useUpdateTransaction,
  useDeletedTransactions,
  useTransactionDetail,
  useSerialNumbers,
  useAddOrDeletePrefix,
  useRestoreTransaction,
  useDeleteTransactionPermanently,
  useDeleteTransaction,
  useTransactionReportsOverview,
  useAllTransactionReportsOverview,
  useDaybookReportsOverview,
  useInvalidateAllQueriesRelatedToTransaction,
  useUpdatePrefix,
};
