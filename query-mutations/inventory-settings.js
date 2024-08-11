import {
  getInventorySettings,
  updateInventorySettings,
} from "@/services/inventory-settings";
import { useBusinessStore } from "@/stores/business";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

function useInventorySettings(options) {
  const businessIdx = useBusinessStore((state) => state.business.idx);
  return useQuery({
    queryKey: ["inventory-settings", businessIdx],
    queryFn: getInventorySettings(businessIdx),
    ...options,
  });
}

function useUpdateInventorySettings({ onSuccess, onError } = {}) {
  const queryClient = useQueryClient();
  const businessIdx = useBusinessStore((state) => state.business.idx);
  return useMutation({
    mutationFn: updateInventorySettings(businessIdx),
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["inventory-settings", businessIdx],
      });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError?.(errorResponse);
    },
  });
}

export { useInventorySettings, useUpdateInventorySettings };
