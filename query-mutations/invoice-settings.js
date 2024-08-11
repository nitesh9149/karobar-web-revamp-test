import {
  getInvoiceSettings,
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
      // queryClient.invalidateQueries({
      //   queryKey: ["invoice-settings", business.idx],
      // });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError?.(errorResponse);
    },
  });
}

export { useInvoiceSettings, useUpdateInvoiceSettings };
