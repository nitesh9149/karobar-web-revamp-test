import { useBusiness } from "@/context/business";
import {
  adjustBalance,
  createPaymentAccount,
  deletePaymentAccount,
  getPaginatedPaymentAccounts,
  getPaymentAccountDetail,
  getPaymentAccounts,
  transferBalance,
  updatePaymentAccount,
} from "@/services/payment";
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useRouter } from "next/router";

function usePaymentAccounts() {
  const business = useBusiness();
  return useQuery({
    queryKey: ["payment-account", "list", business.business.idx],
    queryFn: getPaymentAccounts,
    placeholderData: keepPreviousData,
  });
}

function usePaginatedPaymentAccounts() {
  const business = useBusiness();
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: ["payment-account", "list", business.business.idx, "paginated"],
    queryFn: getPaginatedPaymentAccounts,
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    placeholderData: keepPreviousData,
  });
}

function usePaymentAccountDetail() {
  const router = useRouter();
  const accountId = router.query.id;

  return useQuery({
    queryKey: ["payment-account", "detail", accountId],
    queryFn: () => getPaymentAccountDetail(accountId),
  });
}

function useAddOrUpdatePaymentAccount({ editMode, onSuccess, onError }) {
  const accountId = useRouter().query.id;
  const business = useBusiness();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => {
      return editMode
        ? updatePaymentAccount({ accountId, ...payload })
        : createPaymentAccount(payload);
    },

    onError(error) {
      onError?.(error);
    },

    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["payment-account", "list", business.business.idx],
      });
      editMode &&
        queryClient.invalidateQueries({
          queryKey: ["payment-account", "detail", accountId],
        });

      onSuccess?.(data);
    },
  });
}

function useDeletePaymentAccount({ onSuccess, onError }) {
  const accountId = useRouter().query.id;
  return useMutation({
    mutationFn: () => deletePaymentAccount(accountId),
    onSuccess(data) {
      onSuccess?.(data);
    },
    onError(error) {
      onError?.(error);
    },
  });
}

function useAdjustBalance({ onSuccess, onError }) {
  const accountId = useRouter().query.id;
  const business = useBusiness();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: adjustBalance,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["payment-account", "detail", accountId],
      });
      queryClient.invalidateQueries({
        queryKey: ["payment-account", "list", business.business.idx],
      });
      onSuccess?.(data);
    },
    onError: (error) => {
      onError?.(error);
    },
  });
}

function useTransferBalance({ onSuccess, onError }) {
  const router = useRouter();
  const accountId = router.query.id;
  const business = useBusiness();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: transferBalance,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["payment-account", "detail", accountId],
      });
      queryClient.invalidateQueries({
        queryKey: ["payment-account", "list", business.business.idx],
      });
      onSuccess?.(data);
    },
    onError: (error) => {
      onError?.(error);
    },
  });
}

export {
  usePaymentAccounts,
  usePaginatedPaymentAccounts,
  usePaymentAccountDetail,
  useDeletePaymentAccount,
  useAdjustBalance,
  useTransferBalance,
  useAddOrUpdatePaymentAccount,
};
