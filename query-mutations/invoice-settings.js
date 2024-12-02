import {
  getInvoiceSettings,
  postFeatureWaitList,
  updateInvoiceSettings,
} from "@/services/invoice-settings";
import { useBusinessStore } from "@/stores/business";
import { useMutation, useQuery } from "@tanstack/react-query";

function useInvoiceSettings(options) {
  const businessIdx = useBusinessStore((state) => state.business.idx);
  return useQuery({
    queryKey: ["invoice-settings", businessIdx],
    queryFn: getInvoiceSettings(businessIdx),
    ...options,
  });
}

function useUpdateInvoiceSettings({ onSuccess, onError } = {}) {
  const businessIdx = useBusinessStore((state) => state.business.idx);
  return useMutation({
    mutationFn: updateInvoiceSettings(businessIdx),
    onSuccess(data) {
      console.log("inside onSuccess callback handler", { data });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError?.(errorResponse);
    },
  });
}

function usePostFeatureWaitList({ onSuccess, onError } = {}) {
  return useMutation({
    mutationFn: postFeatureWaitList,
    onSuccess(data) {
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError?.(errorResponse);
    },
  });
}

export { useInvoiceSettings, useUpdateInvoiceSettings, usePostFeatureWaitList };
