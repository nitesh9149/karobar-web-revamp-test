import { useBusiness } from "@/context/business";
import {
  getReferAndEarn,
  getWithdrawalHistory,
  requestWithdrawal,
  sendReminder,
} from "@/services/refer-and-earn";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

function useReferAndEarn() {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["refer-earn-list", business.idx],
    queryFn: getReferAndEarn(),
  });
}
function useWithdrawalHistory(params) {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["withdrawal-history-list", business.idx, params],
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
  useReferAndEarn,
  useWithdrawalHistory,
  useRequestWithdrawal,
  useSendReminder,
};
