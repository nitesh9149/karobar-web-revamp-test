import { useBusiness } from "@/context/business";
import {
  addReduceStock,
  deleteInventoryItem,
  deleteInventorySerialNumber,
  getAllInventoryCategories,
  getAllInventoryUnits,
  getInventoryItemDetail,
  getInventoryItemList,
  getInventorySerialNumberList,
  getInventoryTransactionList,
  postInventoryItem,
  reduceSerialNumber,
  updateInventoryItem,
  updateSerialNumber,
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

function useInventoryTransactions({ id, params }) {
  return useQuery({
    queryKey: ["inventory", "transactions"],
    queryFn: getInventoryTransactionList({ id, params }),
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
        queryKey: ["inventory", "items", "list", business.idx],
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

function useAddReduceStock({ id, onSuccess, onError }) {
  const queryClient = useQueryClient();
  const {
    business: { business },
  } = useBusiness();
  return useMutation({
    mutationFn: addReduceStock(id),
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["inventory", "items", "list", business.idx],
      });
      queryClient.invalidateQueries({
        queryKey: ["inventory", "item", "detail", id],
      });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError(errorResponse);
    },
  });
}

function useDeleteInventoryItem(id, { onSuccess, onError } = {}) {
  const queryClient = useQueryClient();
  const {
    business: { business },
  } = useBusiness();
  return useMutation({
    mutationFn: deleteInventoryItem(id),
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["inventory", "items", "list", business.idx],
      });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError?.(errorResponse);
    },
  });
}

//inventory serial numbers
function useInventorySerialNumbers({ itemId, params }) {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["inventory", "serial", "list", itemId, business?.idx],
    queryFn: getInventorySerialNumberList(params),
    placeholderData: keepPreviousData,
  });
}

function useUpdateSerialNumber({ id, itemId, onSuccess, onError }) {
  const queryClient = useQueryClient();
  const {
    business: { business },
  } = useBusiness();
  return useMutation({
    mutationFn: updateSerialNumber(id),
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["inventory", "serial", "list", itemId, business.idx],
      });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError(errorResponse);
    },
  });
}
function useReduceSerialNumber({ id, itemId, onSuccess, onError }) {
  const queryClient = useQueryClient();
  const {
    business: { business },
  } = useBusiness();
  return useMutation({
    mutationFn: reduceSerialNumber(id),
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["inventory", "serial", "list", itemId, business.idx],
      });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError(errorResponse);
    },
  });
}

function useDeleteInventorySerialNumber(
  id,
  { itemId, onSuccess, onError } = {}
) {
  const queryClient = useQueryClient();
  const {
    business: { business },
  } = useBusiness();
  return useMutation({
    mutationFn: deleteInventorySerialNumber(id),
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["inventory", "serial", "list", itemId, business.idx],
      });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError?.(errorResponse);
    },
  });
}

export {
  useInventoryItems,
  useAllInventoryCategories,
  useAllInventoryUnits,
  useInventoryTransactions,
  useInventoryItemDetail,
  useCreateOrUpdateInventoryItem,
  useDeleteInventoryItem,
  useInventorySerialNumbers,
  useAddReduceStock,
  useUpdateSerialNumber,
  useReduceSerialNumber,
  useDeleteInventorySerialNumber,
};
