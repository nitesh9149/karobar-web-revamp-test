import { useBusiness } from "@/context/business";
import {
  getInventorySettings,
  updateInventorySettings,
} from "@/services/inventory-settings";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

function useInventorySettings(options) {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["inventory-settings", business.idx],
    queryFn: getInventorySettings(business.idx),
    ...options,
  });
}

function useUpdateInventorySettings({ onSuccess, onError } = {}) {
  const queryClient = useQueryClient();
  const {
    business: { business },
  } = useBusiness();
  return useMutation({
    mutationFn: updateInventorySettings(business.idx),
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["inventory-settings", business.idx],
      });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError?.(errorResponse);
    },
  });
}

export { useInventorySettings, useUpdateInventorySettings };
