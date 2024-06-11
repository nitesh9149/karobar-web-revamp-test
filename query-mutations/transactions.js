import { useBusiness } from "@/context/business";
import { deletePayment, postPayment, updatePayment } from "@/services/payments";
import {
  getSerialNumbers,
  getTransactionDetail,
  getTransactionList,
} from "@/services/transactions";
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

// queries

function useTransactions(params, options) {
  const {
    business: { business },
  } = useBusiness();
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: ["transactions", "list", business.idx, params],
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    queryFn: getTransactionList(params),
    placeholderData: keepPreviousData,
    ...options,
  });
}

function useTransactionDetail(id, options) {
  return useQuery({
    queryKey: ["transactions", "detail", id],
    staleTime: Infinity,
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
        queryKey: ["transactions", "list", business.idx],
      });
      if (isEditMode) {
        queryClient.invalidateQueries({
          queryKey: ["transactions", "detail", paymentId],
        });
      } else {
        queryClient.invalidateQueries({
          queryKey: ["serial", "numbers", business.idx],
        });
      }
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError(errorResponse);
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
        queryKey: ["transactions", "list", business.idx],
      });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError?.(errorResponse);
    },
  });
}

export {
  useTransactions,
  useTransactionDetail,
  useSerialNumbers,
  useCreateOrUpdatePayment,
  useDeletePayment,
};
