import { useBusiness } from "@/context/business";
import {
  deleteInventoryItem,
  getAllInventoryCategories,
  getAllInventoryUnits,
  getInventoryItemDetail,
  getInventoryItemList,
  getInventorySerialNumberList,
  postInventoryItem,
  updateInventoryItem,
} from "@/services/inventory";
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

// queries
function useInventoryItems(params) {
  const {
    business: { business },
  } = useBusiness();
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: ["inventory", "items", "list", business.idx, params],
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    queryFn: getInventoryItemList(params),
    placeholderData: keepPreviousData,
  });
}

function useAllInventoryCategories() {
  return useQuery({
    queryKey: ["inventory", "all", "categories"],
    queryFn: getAllInventoryCategories(),
  });
}

function useAllInventoryUnits() {
  return useQuery({
    queryKey: ["inventory", "all", "units"],
    queryFn: getAllInventoryUnits(),
  });
}

function useInventoryItemDetail(id, options) {
  return useQuery({
    queryKey: ["inventory", "item", "detail", id],
    queryFn: getInventoryItemDetail(id),
    ...options,
  });
}

function useCreateOrUpdateInventoryItem({
  id,
  isEditMode = false,
  onSuccess,
  onError,
}) {
  const queryClient = useQueryClient();
  const {
    business: { business },
  } = useBusiness();
  return useMutation({
    mutationFn: isEditMode ? updateInventoryItem(id) : postInventoryItem,
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["inventory", "item", "list", business.idx],
      });
      if (isEditMode) {
        queryClient.invalidateQueries({
          queryKey: ["inventory", "item", "detail", paymentId],
        });
      }
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError(errorResponse);
    },
  });
}

function useDeleteInventoryItem(paymentId, { onSuccess, onError } = {}) {
  const queryClient = useQueryClient();
  const {
    business: { business },
  } = useBusiness();
  return useMutation({
    mutationFn: deleteInventoryItem(paymentId),
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["inventory", "item", "list", business.idx],
      });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError?.(errorResponse);
    },
  });
}

//inventory serial numbers
function useInventorySerialNumbers(params) {
  const {
    business: { business },
  } = useBusiness();
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: ["inventory", "serial", "list", business.idx, params],
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    queryFn: getInventorySerialNumberList(params),
    placeholderData: keepPreviousData,
  });
}

export {
  useInventoryItems,
  useAllInventoryCategories,
  useAllInventoryUnits,
  useInventoryItemDetail,
  useCreateOrUpdateInventoryItem,
  useDeleteInventoryItem,
  useInventorySerialNumbers,
};
