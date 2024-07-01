import { useBusiness } from "@/context/business";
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

const inventoryCategoryKeys = {
  all: ["business", "inventory-category"],

  lists: () => [...inventoryCategoryKeys.all, "list"],

  infiniteList: () => [...inventoryCategoryKeys.lists(), "infinite"],
  infiniteLists: (filters) => [...inventoryCategoryKeys.lists(), filters],

  details: () => [...inventoryCategoryKeys.all, "detail"],
  detail: (id) => [...inventoryCategoryKeys.details(), id],
};

function usePaginatedInventoryCategories({ params } = {}) {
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
  mode = "add",
  onSuccess,
  onError,
}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn:
      mode === "edit" ? updateInventoryCategory : createInventoryCategory,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: inventoryCategoryKeys.lists(),
      });

      mode === "edit" &&
        queryClient.invalidateQueries({
          queryKey: inventoryCategoryKeys.detail(data.idx),
        });

      onSuccess?.(data);
    },
    onError: (error) => {
      onError?.(error);
    },
  });
}

function useDeleteInventoryCategory({ onSuccess }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteInventoryCategory,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: inventoryCategoryKeys.lists(),
      });
      onSuccess?.(data);
    },
  });
}

export {
  usePaginatedInventoryCategories,
  useCreateOrUpdateInventoryCategory,
  useDeleteInventoryCategory,
  useInventoryCategoriesDetail,
};
