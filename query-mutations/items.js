import { useBusiness } from "@/context/business";
import { getItemSampleData, itemBulkCreate } from "@/services/items";
import { useMutation, useQueryClient } from "@tanstack/react-query";

function useItemSampleData(idx, options) {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["item", "sample", business.idx, idx],
    placeholderData: keepPreviousData,
    queryFn: getItemSampleData,
    ...options,
  });
}

function useItemBulkCreate({ saveData = false, onSuccess, onError } = {}) {
  const queryClient = useQueryClient();
  const {
    business: { business },
  } = useBusiness();
  return useMutation({
    mutationFn: itemBulkCreate({ save_data: saveData }),
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["item", "list", business.idx],
      });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError?.(errorResponse);
    },
  });
}

export { useItemSampleData, useItemBulkCreate };
