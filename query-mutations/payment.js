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
import { transactionKeys } from "./transactions";

const paymentAccountKeys = {
  all: ["business", "payment-account"],

  lists: () => [...paymentAccountKeys.all, "list"],
  infiniteLists: () => [...paymentAccountKeys.lists(), "infinite"],

  list: (filters) => [...paymentAccountKeys.lists(), { filters }],
  infiniteList: (filters) => [
    ...paymentAccountKeys.lists(),
    "infinite",
    filters,
  ],

  details: () => [...paymentAccountKeys.all, "detail"],
  detail: (id) => [...paymentAccountKeys.details(), id],
};

function usePaymentAccounts() {
  return useQuery({
    queryKey: paymentAccountKeys.lists(),
    queryFn: getPaymentAccounts,
    placeholderData: keepPreviousData,
  });
}

function useInfinitePaymentAccounts() {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: paymentAccountKeys.infiniteLists(),
    queryFn: getPaginatedPaymentAccounts,
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    placeholderData: keepPreviousData,
  });
}

function usePaginatedPaymentAccounts() {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: paymentAccountKeys.infiniteLists(),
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
    queryKey: paymentAccountKeys.detail(accountId),
    queryFn: () => getPaymentAccountDetail(accountId),
    placeholderData: keepPreviousData,
  });
}

function useAddOrUpdatePaymentAccount({ editMode, onSuccess, onError }) {
  const router = useRouter();
  const accountId = router.query.id;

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
      if (editMode) {
        queryClient.invalidateQueries({
          queryKey: paymentAccountKeys.detail(accountId),
        });
      } else {
        router.push(`/manage-account/${data.idx}`);
      }
      queryClient.invalidateQueries({ queryKey: paymentAccountKeys.lists() });
      onSuccess?.(data);
    },
  });
}

function useDeletePaymentAccount({ onSuccess, onError }) {
  const router = useRouter();
  const accountId = router.query.id;
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => deletePaymentAccount(accountId),
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: paymentAccountKeys.lists(),
      });
      onSuccess?.(data);
    },
    onError(error) {
      onError?.(error);
    },
  });
}

function useAdjustBalance({ onSuccess, onError }) {
  const accountId = useRouter().query.id;
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: adjustBalance,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: paymentAccountKeys.detail(accountId),
      });
      queryClient.invalidateQueries({
        queryKey: paymentAccountKeys.lists(),
      });
      queryClient.invalidateQueries({
        queryKey: transactionKeys.lists(),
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
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: transferBalance,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: paymentAccountKeys.detail(accountId),
      });
      queryClient.invalidateQueries({
        queryKey: paymentAccountKeys.lists(),
      });
      queryClient.invalidateQueries({
        queryKey: transactionKeys.lists(),
      });
      onSuccess?.(data);
    },
    onError: (error) => {
      onError?.(error);
    },
  });
}

export {
  paymentAccountKeys,
  usePaymentAccounts,
  usePaginatedPaymentAccounts,
  usePaymentAccountDetail,
  useDeletePaymentAccount,
  useAdjustBalance,
  useTransferBalance,
  useAddOrUpdatePaymentAccount,
  useInfinitePaymentAccounts,
};
