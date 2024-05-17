import { useBusiness } from "@/context/business";
import { deletePayment, postPayment, updatePayment } from "@/services/payments";
import {
  getSerialNumbers,
  getTransactionDetail,
  getTransactionList,
} from "@/services/transaction";
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

// queries
function useTransactions(params) {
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
  });
}

function useTransactionDetail(id) {
  return useQuery({
    queryKey: ["transactions", "detail", id],
    staleTime: Infinity,
    queryFn: getTransactionDetail(id),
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
function useCreatePayment({ onSuccess, onError }) {
  const queryClient = useQueryClient();
  const {
    business: { business },
  } = useBusiness();
  return useMutation({
    mutationFn: postPayment,
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["transactions", "list", business.idx],
      });
      queryClient.invalidateQueries({
        queryKey: ["serial", "numbers", business.idx],
      });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError(errorResponse);
    },
  });
}

function useUpdatePayment(paymentId, { onSuccess, onError } = {}) {
  const queryClient = useQueryClient();
  const {
    business: { business },
  } = useBusiness();
  return useMutation({
    mutationFn: updatePayment(paymentId),
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["transactions", "list", business.idx],
      });
      queryClient.invalidateQueries({
        queryKey: ["transactions", "detail", paymentId],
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
  useCreatePayment,
  useUpdatePayment,
  useDeletePayment,
};
