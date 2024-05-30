import { useBusiness } from "@/context/business";
import {
  getReferAndEarn,
  getWithdrawalHistory,
  requestWithdrawal,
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

export { useReferAndEarn, useWithdrawalHistory, useRequestWithdrawal };
