import { useBusiness } from "@/context/business";
import {
  createStaff,
  deleteStaff,
  getPermissions,
  getStaffs,
  updateStaff,
} from "@/services/manage-staffs";
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

function usePaginatedStaffs() {
  const {
    business: { business },
  } = useBusiness();
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: ["staffs", business.idx],
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    placeholderData: keepPreviousData,
    queryFn: getStaffs(),
  });
}

function usePermissions() {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["permissions", business.idx],
    queryFn: getPermissions(),
  });
}

function useCreateOrUpdateStaff({ mode = "add", onSuccess, onError }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: mode === "edit" ? updateStaff : createStaff,
    onSuccess(data) {
      queryClient.invalidateQueries({ queryKey: ["staffs"] });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError(errorResponse);
    },
  });
}

function useDeleteStaff({ onSuccess }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteStaff,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["staffs"] });
      onSuccess?.(data);
    },
  });
}

export {
  useCreateOrUpdateStaff,
  usePaginatedStaffs,
  usePermissions,
  useDeleteStaff,
};
