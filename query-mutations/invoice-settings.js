import { useBusiness } from "@/context/business";
import {
  getInvoiceSettings,
  updateInvoiceSettings,
} from "@/services/invoice-settings";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

function useInvoiceSettings(options) {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["invoice-settings", business.idx],
    queryFn: getInvoiceSettings(business.idx),
    ...options,
  });
}

function useUpdateInvoiceSettings({ onSuccess, onError } = {}) {
  const queryClient = useQueryClient();
  const {
    business: { business },
  } = useBusiness();
  return useMutation({
    mutationFn: updateInvoiceSettings(business.idx),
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
