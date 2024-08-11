import {
  getTransactionSettings,
  updateTransactionSettings,
} from "@/services/transaction-settings";
import { useBusinessStore } from "@/stores/business";
import { useMutation, useQuery } from "@tanstack/react-query";

function useTransactionSettings(options) {
  const businessIdx = useBusinessStore((state) => state.business.idx);
  return useQuery({
    queryKey: ["transaction-settings", businessIdx],
    queryFn: getTransactionSettings(businessIdx),
    ...options,
  });
}

function useUpdateTransactionSettings({ onSuccess, onError } = {}) {
  const businessIdx = useBusinessStore((state) => state.business.idx);
  return useMutation({
    mutationFn: updateTransactionSettings(businessIdx),
    onSuccess(data) {
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError?.(errorResponse);
    },
  });
}

export { useTransactionSettings, useUpdateTransactionSettings };
