import {
  adjustBalance,
  createPaymentAccount,
  deletePaymentAccount,
  getPaginatedPaymentAccounts,
  getPaymentAccountDetail,
  getPaymentAccounts,
  updatePaymentAccount,
} from "./services";
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useRouter } from "next/router";
import { transactionKeys } from "../transaction/queries-mutations";
import mixpanel from "@/lib/mixpanel";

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

function usePaymentAccounts(options) {
  console.trace("where is this being called?");
  return useQuery({
    queryKey: paymentAccountKeys.list(),
    queryFn: () => getPaymentAccounts(),
    placeholderData: keepPreviousData,
    ...options,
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
  console.log({ query: router.query });
  return useQuery({
    queryKey: paymentAccountKeys.detail(accountId),
    queryFn: () => getPaymentAccountDetail(accountId),
    placeholderData: keepPreviousData,
  });
}

function useAddOrUpdatePaymentAccount({ editMode, onSuccess }) {
  const router = useRouter();
  const accountId = router.query.id;

  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => {
      return editMode
        ? updatePaymentAccount({ accountId, ...payload })
        : createPaymentAccount(payload);
    },

    onSuccess(data) {
      if (editMode) {
        queryClient.invalidateQueries({
          queryKey: paymentAccountKeys.detail(accountId),
        });
      } else {
        mixpanel.trackCreateAccount({ accountType: data.account_type });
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

      mixpanel.trackCreateTransaction({
        type: data.type,
        note: data.note,
        mode: data.from_account,
        amount: data.total_amount,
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
  useAddOrUpdatePaymentAccount,
  useInfinitePaymentAccounts,
};
