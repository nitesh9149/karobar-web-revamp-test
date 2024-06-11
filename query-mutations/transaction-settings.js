import { useBusiness } from "@/context/business";
import {
  getTransactionSettings,
  updateTransactionSettings,
} from "@/services/transaction-settings";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

function useTransactionSettings(options) {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["transaction-settings", business.idx],
    queryFn: getTransactionSettings(business.idx),
    ...options,
  });
}

function useUpdateTransactionSettings({ onSuccess, onError } = {}) {
  const queryClient = useQueryClient();
  const {
    business: { business },
  } = useBusiness();
  return useMutation({
    mutationFn: updateTransactionSettings(business.idx),
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["transaction-settings", business.idx],
      });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError?.(errorResponse);
    },
  });
}

export { useTransactionSettings, useUpdateTransactionSettings };
