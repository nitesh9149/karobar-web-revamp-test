import { useBusiness } from "@/context/business";
import {
  addReduceStock,
  checkItemError,
  deleteInventoryItem,
  deleteInventorySerialNumber,
  deleteItemPermanently,
  deleteItemTransaction,
  getAllInventoryBatches,
  getAllInventoryCategories,
  getAllInventoryUnits,
  getDeletedItemsList,
  getInventoryBatchList,
  getInventoryItemDetail,
  getInventoryItemList,
  getInventorySerialNumberList,
  getInventoryTransactionList,
  postInventoryItem,
  reduceSerialNumber,
  restoreItem,
  updateInventoryBatches,
  updateInventoryItem,
  updateItemStock,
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

function useAllInventoryCategories(params) {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["inventory", "all", "categories", business.idx, params],
    queryFn: getAllInventoryCategories(params),
    placeholderData: keepPreviousData,
  });
}

function useAllInventoryUnits() {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["inventory", "all", "units", business.idx],
    queryFn: getAllInventoryUnits(),
  });
}

function useAllInventoryBatches(idx) {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["inventory", "all", "batch", business.idx],
    queryFn: getAllInventoryBatches(idx),
  });
}

function useInfiniteInventoryTransactions(id, params) {
  const {
    business: { business },
  } = useBusiness();
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: ["inventory", "transactions", id, params, business.idx],
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    queryFn: getInventoryTransactionList(id, params),
    placeholderData: keepPreviousData,
  });
}

function useInventoryBatches(params) {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["inventory", "batches", params, business.idx],
    queryFn: getInventoryBatchList(params),
  });
}

function useInventoryItemDetail(id, options) {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["inventory", "item", "detail", id, business.idx],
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
          queryKey: ["inventory", "item", "detail", id, business.idx],
        });
      }
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError(errorResponse);
    },
  });
}

function useCheckItemError({ onSuccess, onError }) {
  return useMutation({
    mutationFn: checkItemError,
    onSuccess(data) {
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError(errorResponse);
    },
  });
}

function useAddReduceStock({ id, isEditMode = false, onSuccess, onError }) {
  const queryClient = useQueryClient();
  const {
    business: { business },
  } = useBusiness();
  return useMutation({
    mutationFn: isEditMode ? updateItemStock : addReduceStock(id),
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["inventory", "items", "list", business.idx],
      });
      queryClient.invalidateQueries({
        queryKey: ["inventory", "transactions", id],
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

function useDeleteItemTransaction({ itemId, onSuccess, onError } = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteItemTransaction,
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["inventory", "items", "list"],
      });
      queryClient.invalidateQueries({
        queryKey: ["inventory", "transactions", itemId],
      });
      queryClient.invalidateQueries({
        queryKey: ["inventory", "item", "detail", itemId],
      });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError?.(errorResponse);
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
function useInventorySerialNumbers(params, options) {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: [
      "inventory",
      "serial",
      "list",
      params?.item,
      business.idx,
      params,
    ],
    queryFn: getInventorySerialNumberList(params),
    ...options,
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

function useReduceSerialNumber({ id, onSuccess, onError }) {
  const queryClient = useQueryClient();
  const {
    business: { business },
  } = useBusiness();
  return useMutation({
    mutationFn: reduceSerialNumber(id),
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["inventory", "serial", "list", id, business.idx],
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

function useUpdateBatch({ id, itemId, onSuccess, onError }) {
  const queryClient = useQueryClient();
  const {
    business: { business },
  } = useBusiness();
  return useMutation({
    mutationFn: updateInventoryBatches(id),
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["inventory", "batches", itemId, business.idx],
      });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError(errorResponse);
    },
  });
}

//recycle bin
function useDeletedItems(params, options) {
  const {
    business: { business },
  } = useBusiness();
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: ["inventory", "list", "deleted", business.idx, params],
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    queryFn: getDeletedItemsList(params),
    placeholderData: keepPreviousData,
    ...options,
  });
}

function useRestoreItem({ onSuccess, onError } = {}) {
  const queryClient = useQueryClient();
  const {
    business: { business },
  } = useBusiness();
  return useMutation({
    mutationFn: restoreItem(),
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["inventory", "list", "deleted", business.idx],
      });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError?.(errorResponse);
    },
  });
}

function useDeleteItemPermanently({ onSuccess, onError } = {}) {
  const queryClient = useQueryClient();
  const {
    business: { business },
  } = useBusiness();
  return useMutation({
    mutationFn: deleteItemPermanently(),
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["inventory", "list", "deleted", business.idx],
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
  useInfiniteInventoryTransactions,
  useInventoryItemDetail,
  useCreateOrUpdateInventoryItem,
  useDeleteInventoryItem,
  useInventorySerialNumbers,
  useAddReduceStock,
  useUpdateSerialNumber,
  useReduceSerialNumber,
  useDeleteInventorySerialNumber,
  useInventoryBatches,
  useUpdateBatch,
  useAllInventoryBatches,
  useCheckItemError,
  useDeletedItems,
  useRestoreItem,
  useDeleteItemPermanently,
  useDeleteItemTransaction,
};
