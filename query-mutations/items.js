import { getItemSampleData, itemBulkCreate } from "@/services/items";
import { useMutation, useQueryClient } from "@tanstack/react-query";

function useItemSampleData(idx, options) {
  return useQuery({
    queryKey: ["item", "sample", idx],
    placeholderData: keepPreviousData,
    queryFn: getItemSampleData,
    ...options,
  });
}

function useItemBulkCreate({ saveData = false, onSuccess, onError } = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: itemBulkCreate({ save_data: saveData }),
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["item", "list"],
      });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError?.(errorResponse);
    },
  });
}

export { useItemSampleData, useItemBulkCreate };
