import { useBusiness } from "@/context/business";
import { deletePayment, postPayment, updatePayment } from "@/services/payments";
import {
  deleteTransactionPermanently,
  getDeletedTransactionList,
  getSerialNumbers,
  getTransactionDetail,
  getTransactionList,
  restoreTransaction,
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
  const {
    business: { business },
  } = useBusiness();
  return useMutation({
    mutationFn: deleteTransactionPermanently(),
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

export {
  useInfiniteTransactions,
  useTransactions,
  useDeletedTransactions,
  useTransactionDetail,
  useSerialNumbers,
  useCreateOrUpdatePayment,
  useDeletePayment,
  useRestoreTransaction,
  useDeleteTransactionPermanently,
};
