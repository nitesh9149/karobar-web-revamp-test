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

// queries

function useInfiniteTransactions(params, options) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: ["transaction", "list", "infinite", params],
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    queryFn: getTransactionList(params),
    placeholderData: keepPreviousData,
    ...options,
  });
}

function useTransactions(params, options) {
  const {
    business: { business },
  } = useBusiness();
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: ["transaction", "list", "infinite", business.idx, params],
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
    queryKey: ["transactions", "detail", id],
    queryFn: getTransactionDetail(id),
    ...options,
  });
}

function useSerialNumbers() {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["serial", "numbers", business.idx],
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
  const queryClient = useQueryClient();
  const {
    business: { business },
  } = useBusiness();
  return useMutation({
    mutationFn: isEditMode ? updatePayment(paymentId) : postPayment,
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["transaction", "list", "infinite", business.idx],
      });
      queryClient.invalidateQueries({
        queryKey: ["serial", "numbers", business.idx],
      });
      if (isEditMode) {
        queryClient.invalidateQueries({
          queryKey: ["transactions", "detail", paymentId],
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

function useDeletePayment(paymentId, { onSuccess, onError } = {}) {
  const queryClient = useQueryClient();
  const {
    business: { business },
  } = useBusiness();
  return useMutation({
    mutationFn: deletePayment(paymentId),
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["transaction", "list", "infinite", business.idx],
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
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteTransaction,
    onSuccess: (data) => {
      onSuccess?.(data);
      queryClient.invalidateQueries({
        queryKey: ["transaction", "list", "infinite"],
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
        queryKey: ["transaction", "list", "infinite"],
      });
    },
    ...rest,
  });
}

export {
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
