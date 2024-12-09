import {
  createInventoryCategory,
  deleteInventoryCategory,
  getInventoryCategoriesDetail,
  getPaginatedInventoryCategories,
  updateInventoryCategory,
} from "@/services/inventory-categories";
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { inventoryKeys } from "./inventory";
import mixpanel from "@/lib/mixpanel";

const inventoryCategoryKeys = {
  all: ["business", "inventory-category"],

  lists: () => [...inventoryCategoryKeys.all, "list"],

  infiniteList: () => [...inventoryCategoryKeys.lists(), "infinite"],
  infiniteLists: (filters) => [...inventoryCategoryKeys.lists(), filters],

  details: () => [...inventoryCategoryKeys.all, "detail"],
  detail: (id) => [...inventoryCategoryKeys.details(), id],
};

function useInfiniteInventoryCategories({ params } = {}) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: inventoryCategoryKeys.infiniteLists(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    placeholderData: keepPreviousData,
    queryFn: getPaginatedInventoryCategories(params),
  });
}

function useInventoryCategoriesDetail(idx) {
  return useQuery({
    queryKey: inventoryCategoryKeys.detail(idx),
    queryFn: getInventoryCategoriesDetail(idx),
  });
}

// mutations
function useCreateOrUpdateInventoryCategory({
  isEditMode,
  onSuccess,
  onError,
}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: isEditMode ? updateInventoryCategory : createInventoryCategory,
    onSuccess: (data) => {
      if (!isEditMode) {
        mixpanel.trackCreateCategory({ type: "item", name: data.name });
      }

      queryClient.invalidateQueries({
        queryKey: inventoryKeys.categoryLists(),
      });

      onSuccess?.(data);
    },
    onError: (error) => {
      onError?.(error);
    },
  });
}

function useDeleteInventoryCategory({ onSuccess, onError }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteInventoryCategory,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: inventoryKeys.categoryLists(),
      });
      onSuccess?.(data);
    },
    onError: (error) => {
      onError?.(error);
    },
  });
}

export {
  useInfiniteInventoryCategories,
  useCreateOrUpdateInventoryCategory,
  useDeleteInventoryCategory,
  useInventoryCategoriesDetail,
};
