import { useBusiness } from "@/context/business";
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
  const {
    business: { business },
  } = useBusiness();
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: ["inventory", "unit", "list", business.idx, params],
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    placeholderData: keepPreviousData,
    queryFn: getInventoryUnitList(params),
  });
}

function useInventoryUnitDetail(idx, options) {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["inventory", "unit", "detail", business.idx, idx],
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
  const {
    business: { business },
  } = useBusiness();
  return useMutation({
    mutationFn: isEditMode ? updateInventoryUnit(unitId) : createInventoryUnit,
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["inventory", "unit", "list", business.idx],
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
  const {
    business: { business },
  } = useBusiness();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteInventoryUnit(idx),
    onSuccess: (data) => {
      if (canDelete) {
        queryClient.invalidateQueries({
          queryKey: ["inventory", "unit", "list", business.idx],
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
