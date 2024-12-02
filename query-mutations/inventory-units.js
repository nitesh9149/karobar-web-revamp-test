import mixpanel from "@/lib/mixpanel";
import {
  createInventoryUnit,
  deleteInventoryUnit,
  getInventoryUnitDetail,
  getInventoryUnitList,
  updateInventoryUnit,
} from "@/services/inventory-units";
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

function useInventoryUnitList(params) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: ["inventory", "unit", "list", params],
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    placeholderData: keepPreviousData,
    queryFn: getInventoryUnitList(params),
  });
}

function useInventoryUnitDetail(idx, options) {
  return useQuery({
    queryKey: ["inventory", "unit", "detail", idx],
    placeholderData: keepPreviousData,
    queryFn: getInventoryUnitDetail(idx),
    ...options,
  });
}

function useCreateOrUpdateInventoryUnit({
  isEditMode = false,
  unitId,
  onSuccess,
  onError,
} = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: isEditMode ? updateInventoryUnit(unitId) : createInventoryUnit,
    onSuccess(data) {
      if (!isEditMode) {
        mixpanel.trackCreateUnit({ name: data.name, short: data.short });
      }

      queryClient.invalidateQueries({
        queryKey: ["inventory", "unit", "list"],
      });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError?.(errorResponse);
    },
  });
}

function useDeleteInventoryUnit(
  idx,
  { onSuccess, onError, canDelete = false }
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteInventoryUnit(idx),
    onSuccess: (data) => {
      if (canDelete) {
        queryClient.invalidateQueries({
          queryKey: ["inventory", "unit", "list"],
        });
      }
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError?.(errorResponse);
    },
  });
}

export {
  useInventoryUnitList,
  useInventoryUnitDetail,
  useCreateOrUpdateInventoryUnit,
  useDeleteInventoryUnit,
};
