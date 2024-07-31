import { useBusiness } from "@/context/business";
import {
  addReduceStock,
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
  createInventoryItem,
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

export const inventoryKeys = {
  all: ["business", "inventory"],

  lists: () => [...inventoryKeys.all, "list"],
  deletedLists: () => [...inventoryKeys.all, "deleted", "list"],
  infiniteLists: () => [...inventoryKeys.lists(), "infinite"],

  categoryLists: () => [...inventoryKeys.all, "category", "list"],
  unitLists: () => [...inventoryKeys.all, "unit", "list"],

  list: (filters) => [...inventoryKeys.lists(), { filters }],
  infiniteList: (filters) => [...inventoryKeys.lists(), "infinite", filters],

  infiniteTransactionList: (filters) => [
    ...inventoryKeys.all,
    "infinite",
    "transactions",
    filters,
  ],

  categoryList: (filters) => [...inventoryKeys.categoryLists(), filters],
  unitList: (filters) => [...inventoryKeys.unitLists(), filters],
  deletedList: (filters) => [...inventoryKeys.deletedLists(), filters],

  details: () => [...inventoryKeys.all, "detail"],
  detail: (id) => [...inventoryKeys.details(), id],
};

// queries
function useInfiniteInventoryList(params) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: inventoryKeys.infiniteList(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    placeholderData: keepPreviousData,
    queryFn: ({ pageParam }) =>
      getInventoryItemList({ page: pageParam, ...params }),
  });
}

function useInventoryItemDetail(idx, options) {
  return useQuery({
    queryKey: inventoryKeys.detail(idx),
    queryFn: getInventoryItemDetail(idx),
    ...options,
  });
}

function useCreateOrUpdateInventoryItem({ idx, onSuccess, onError }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: idx ? updateInventoryItem(idx) : createInventoryItem,
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: inventoryKeys.lists(),
      });
      idx &&
        queryClient.invalidateQueries({
          queryKey: inventoryKeys.detail(idx),
        });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError(errorResponse);
    },
  });
}

function useDeleteInventoryItem({ onSuccess, onError }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteInventoryItem,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: inventoryKeys.lists() });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError?.(errorResponse);
    },
  });
}

//all-inventory-categories
function useAllInventoryCategories(params) {
  return useQuery({
    queryKey: inventoryKeys.categoryList(params),
    queryFn: getAllInventoryCategories(params),
    placeholderData: keepPreviousData,
  });
}

//all-inventory-units
function useAllInventoryUnits() {
  return useQuery({
    queryKey: inventoryKeys.unitList(),
    queryFn: getAllInventoryUnits,
  });
}

//inventory item transaction
function useInfiniteInventoryTransactionList(params) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: inventoryKeys.infiniteTransactionList(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    queryFn: ({ pageParam }) =>
      getInventoryTransactionList({ page: pageParam, ...params }),
    placeholderData: keepPreviousData,
  });
}

function useUpdateItemStock({ idx, onSuccess, onError }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateItemStock,
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: inventoryKeys.lists(),
      });
      queryClient.invalidateQueries({
        queryKey: inventoryKeys.detail(idx),
      });
      queryClient.invalidateQueries({
        queryKey: inventoryKeys.infiniteTransactionList({ idx }),
      });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError(errorResponse);
    },
  });
}

function useAddReduceStock({ idx, isEditMode = false, onSuccess, onError }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: isEditMode ? updateItemStock : addReduceStock(idx),
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: inventoryKeys.lists(),
      });
      queryClient.invalidateQueries({
        queryKey: inventoryKeys.infiniteTransactionList({ idx }),
      });
      queryClient.invalidateQueries({
        queryKey: inventoryKeys.detail(idx),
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
        queryKey: inventoryKeys.infiniteTransactionList({ idx: itemId }),
      });
      queryClient.invalidateQueries({
        queryKey: inventoryKeys.detail(itemId),
      });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError?.(errorResponse);
    },
  });
}

//recycle bin
function useDeletedItems(params, options) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: inventoryKeys.deletedLists(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    queryFn: ({ pageParam }) =>
      getDeletedItemsList({ page: pageParam, ...params }),
    placeholderData: keepPreviousData,
    ...options,
  });
}

function useRestoreItem({ onSuccess, onError } = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: restoreItem,
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: inventoryKeys.deletedList(),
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
  return useMutation({
    mutationFn: deleteItemPermanently,
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: inventoryKeys.deletedList(),
      });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError?.(errorResponse);
    },
  });
}

//inventory batches
function useAllInventoryBatches(idx) {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["inventory", "all", "batch", business.idx],
    queryFn: getAllInventoryBatches(idx),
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

export {
  useInfiniteInventoryList,
  useAllInventoryCategories,
  useAllInventoryUnits,
  useInfiniteInventoryTransactionList,
  useInventoryItemDetail,
  useCreateOrUpdateInventoryItem,
  useDeleteInventoryItem,
  useInventorySerialNumbers,
  useAddReduceStock,
  useUpdateItemStock,
  useUpdateSerialNumber,
  useReduceSerialNumber,
  useDeleteInventorySerialNumber,
  useInventoryBatches,
  useUpdateBatch,
  useAllInventoryBatches,
  useDeletedItems,
  useRestoreItem,
  useDeleteItemPermanently,
  useDeleteItemTransaction,
};
