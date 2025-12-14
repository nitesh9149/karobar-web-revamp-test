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
  getInventoryReportsOverview,
  getInventoryItemSearchList,
  getPartyWiseItemRate,
  getBarcodeData,
} from "@/services/inventory";
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import mixpanel from "@/lib/mixpanel";

export const inventoryKeys = {
  all: ["business", "inventory"],

  lists: () => [...inventoryKeys.all, "list"],
  deletedLists: () => [...inventoryKeys.all, "deleted", "list"],
  infiniteLists: () => [...inventoryKeys.lists(), "infinite"],

  categoryLists: () => [...inventoryKeys.all, "category", "list"],
  unitLists: () => [...inventoryKeys.all, "unit", "list"],

  list: (filters) => [...inventoryKeys.lists(), { filters }],
  infiniteList: (filters) => [...inventoryKeys.lists(), "infinite", filters],
  infiniteSearchList: (filters) => [
    ...inventoryKeys.lists(),
    "infinite",
    "search",
    filters,
  ],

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
function useInfiniteInventoryList(
  { isDefaultParams, ...params } = {},
  options,
) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: inventoryKeys.infiniteList(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    placeholderData: keepPreviousData,
    queryFn: async (args) => {
      const list = getInventoryItemList(params)(args);
      const hasDefaultParamsSpecified = isDefaultParams !== undefined;

      if (hasDefaultParamsSpecified) {
        return { showQuantity: isDefaultParams, ...list };
      }
      return list;
    },
    ...options,
  });
}

function useInfiniteInventorySearchList(
  { isDefaultParams, ...params } = {},
  options,
) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: inventoryKeys.infiniteSearchList(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    placeholderData: keepPreviousData,
    queryFn: async (args) => {
      const list = getInventoryItemSearchList(params)(args);
      const hasDefaultParamsSpecified = isDefaultParams !== undefined;

      if (hasDefaultParamsSpecified) {
        return { showQuantity: isDefaultParams, ...list };
      }
      return list;
    },
    ...options,
  });
}

function useInventoryTransactionsOverview(params) {
  return useQuery({
    queryKey: ["inventory", "overview", params],
    queryFn: getInventoryReportsOverview(params),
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
      try {
        if (!idx) {
          mixpanel.trackCreateItem({
            category: data.category,
            type: data.item_type,
            openingStock: data.opening_stock,
            salePrice: data.sales_price,
            purchasePrice: data.purchase_price,
            secondaryUnitSalesPrice: data.secondary_unit_sales_price,
            unit: data.primary_unit,
            secondaryUnit: data.secondary_unit,
            lowStockAlert: data.low_stock,
            image: data.item_image,
            wholesalePrice: data.wholesale_price,
            mrp: data.market_price,
            code: data.code,
            location: data.location,
            description: data.description,
          });
        }

        queryClient.invalidateQueries({
          queryKey: inventoryKeys.lists(),
        });
        idx &&
          queryClient.invalidateQueries({
            queryKey: inventoryKeys.detail(idx),
          });
        onSuccess?.(data);
      } catch (error) {
        console.log({ error });
      }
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
function useInfiniteInventoryTransactionList(
  { isDefaultParams, ...params } = {},
  options,
) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: inventoryKeys.infiniteTransactionList({
      ...params,
      idx: params?.itemId,
    }),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },

    queryFn: async (args) => {
      const list = await getInventoryTransactionList(params)(args);
      const hasDefaultParamsSpecified = isDefaultParams !== undefined;
      if (hasDefaultParamsSpecified) {
        return { showQuantity: isDefaultParams, ...list };
      }
      return list;
    },

    placeholderData: keepPreviousData,
    ...options,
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
  return useQuery({
    queryKey: ["inventory", "all", "batch"],
    queryFn: getAllInventoryBatches(idx),
  });
}

function useInventoryBatches(params) {
  return useQuery({
    queryKey: ["inventory", "batches", params],
    queryFn: getInventoryBatchList(params),
  });
}

function useUpdateBatch({ id, itemId, onSuccess, onError }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateInventoryBatches(id),
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["inventory", "batches", itemId],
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
  return useQuery({
    queryKey: ["inventory", "serial", "list", params?.item, params],
    queryFn: getInventorySerialNumberList(params),
    ...options,
    placeholderData: keepPreviousData,
  });
}

function useUpdateSerialNumber({ id, itemId, onSuccess, onError }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateSerialNumber(id),
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["inventory", "serial", "list", itemId],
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
  return useMutation({
    mutationFn: reduceSerialNumber(id),
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["inventory", "serial", "list", id],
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
  { itemId, onSuccess, onError } = {},
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteInventorySerialNumber(id),
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["inventory", "serial", "list", itemId],
      });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError?.(errorResponse);
    },
  });
}

function usePartyWiseItemRate(idx, params, options) {
  return useQuery({
    queryKey: ["inventory", "party-wise-item-rate", idx, params],
    queryFn: getPartyWiseItemRate(idx, params),
    keepPreviousData: false,
    placeholderData: undefined,
    ...options,
  });
}

function useBarcode() {
  return useQuery({
    queryKey: ["inventory", "barcode"],
    queryFn: getBarcodeData,
  });
}

export {
  useInfiniteInventoryList,
  useAllInventoryCategories,
  useInventoryTransactionsOverview,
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
  useInfiniteInventorySearchList,
  usePartyWiseItemRate,
  useBarcode,
};
