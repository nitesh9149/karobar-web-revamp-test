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

function usePaginatedInventoryCategories({ params } = {}) {
  const {
    business: { business },
  } = useBusiness();
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: ["paginated-inventory-categories", "list", business.idx, params],
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    placeholderData: keepPreviousData,
    queryFn: getPaginatedInventoryCategories(params),
  });
}

function useInventoryCategoriesDetail(idx) {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["inventory-category-detail", business.idx, idx],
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
  const {
    business: { business },
  } = useBusiness();
  return useMutation({
    mutationFn:
      mode === "edit" ? updateInventoryCategory : createInventoryCategory,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["paginated-inventory-categories"],
        queryKey: ["inventory", "all", "categories", business.idx],
      });
      mode === "edit" &&
        queryClient.invalidateQueries({
          queryKey: ["inventory-category-detail", business.idx, data.idx],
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
        queryKey: ["paginated-inventory-categories"],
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
