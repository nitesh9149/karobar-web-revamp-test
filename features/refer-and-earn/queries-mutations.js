import {
  getReferAndEarnEarnings,
  getReferAndEarnSummary,
  getWithdrawalHistory,
  requestWithdrawal,
  sendReminder,
} from "./services";
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

function useReferAndEarnSummary() {
  return useQuery({
    queryKey: ["refer-and-earn-summary"],
    queryFn: getReferAndEarnSummary(),
  });
}

function useInfiniteReferAndEarnEarnings(params = {}) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: ["refer-and-earn-earnings", "list", "infinite", params],
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    placeholderData: keepPreviousData,
    queryFn: getReferAndEarnEarnings(params),
  });
}

function useWithdrawalHistory(params) {
  return useQuery({
    queryKey: ["withdrawal-history-list", params],
    queryFn: getWithdrawalHistory(params),
  });
}
// mutations

function useSendReminder({ onSuccess, onError }) {
  return useMutation({
    mutationFn: sendReminder,
    onSuccess(data) {
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError(errorResponse);
    },
  });
}

function useRequestWithdrawal({ onSuccess, onError }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: requestWithdrawal,
    onSuccess(data) {
      queryClient.invalidateQueries({ queryKey: ["withdrawal-history-list"] });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError(errorResponse);
    },
  });
}

export {
  useReferAndEarnSummary,
  useWithdrawalHistory,
  useRequestWithdrawal,
  useSendReminder,
  useInfiniteReferAndEarnEarnings,
};
