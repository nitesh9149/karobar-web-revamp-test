import { useBusiness } from "@/context/business";
import { deletePayment, postPayment, updatePayment } from "@/services/payments";
import {
  deleteTransaction,
  deleteTransactionPermanently,
  getDeletedTransactionList,
  getSerialNumbers,
  getTransactionDetail,
  getTransactionList,
  restoreTransaction,
  updateTransaction,
} from "@/services/transactions";
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { partyKeys } from "./parties";
import { useRouter } from "next/router";

// queries
const transactionKeys = {
  all: ["business", "transaction"],

  lists: () => [...transactionKeys.all, "list"],
  infiniteLists: () => [...transactionKeys.lists(), "infinite"],

  list: (filters) => [...transactionKeys.lists(), { filters }],
  infiniteList: (filters) => [...transactionKeys.lists(), "infinite", filters],

  details: () => [...transactionKeys.all, "detail"],
  detail: (id) => [...transactionKeys.details(), id],
};

function useInfiniteTransactions(params, options) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: transactionKeys.infiniteList(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    queryFn: getTransactionList(params),
    placeholderData: keepPreviousData,
    ...options,
  });
}

function useTransactions(params, options) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: transactionKeys.infiniteList(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    queryFn: getTransactionList(params),
    placeholderData: keepPreviousData,
    ...options,
  });
}

function useDeletedTransactions(params, options) {
  const {
    business: { business },
  } = useBusiness();
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: ["transactions", "list", "deleted", business.idx, params],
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

function useSerialNumbers() {
  return useQuery({
    queryKey: ["serial", "numbers"],
    staleTime: Infinity,
    queryFn: getSerialNumbers,
  });
}

function useCreateOrUpdatePayment({
  paymentId,
  isEditMode,
  onSuccess,
  onError,
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const partyId = router.query.id;
  return useMutation({
    mutationFn: isEditMode ? updatePayment(paymentId) : postPayment,
    onSuccess(data) {
      queryClient.invalidateQueries({ queryKey: partyKeys.lists() });
      queryClient.invalidateQueries({ queryKey: transactionKeys.lists() });
      partyId &&
        queryClient.invalidateQueries({ queryKey: partyKeys.detail(partyId) });
      queryClient.invalidateQueries({
        queryKey: ["serial", "numbers"],
      });

      if (isEditMode) {
        queryClient.invalidateQueries({
          queryKey: transactionKeys.detail(paymentId),
        });
      }
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError(errorResponse);
    },
  });
}

function useRestoreTransaction({ onSuccess, onError } = {}) {
  const queryClient = useQueryClient();
  const {
    business: { business },
  } = useBusiness();
  return useMutation({
    mutationFn: restoreTransaction(),
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["transactions", "list", "deleted", business.idx],
      });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError?.(errorResponse);
    },
  });
}

// Must be removed form here
function useDeletePayment(paymentId, { onSuccess, onError } = {}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const partyId = router.query.id;
  return useMutation({
    mutationFn: deletePayment(paymentId),
    onSuccess(data) {
      queryClient.invalidateQueries({ queryKey: partyKeys.lists() });
      queryClient.invalidateQueries({ queryKey: transactionKeys.lists() });
      queryClient.invalidateQueries({ queryKey: partyKeys.detail(partyId) });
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
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteTransaction,
    onSuccess: (data) => {
      onSuccess?.(data);

      queryClient.invalidateQueries({
        queryKey: transactionKeys.infiniteLists(),
      });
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
    },
    ...rest,
  });
}

export {
  transactionKeys,
  useInfiniteTransactions,
  useTransactions,
  useUpdateTransaction,
  useDeletedTransactions,
  useTransactionDetail,
  useSerialNumbers,
  useCreateOrUpdatePayment,
  useDeletePayment,
  useRestoreTransaction,
  useDeleteTransactionPermanently,
  useDeleteTransaction,
};
