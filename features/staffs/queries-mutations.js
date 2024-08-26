import {
  createStaff,
  deleteStaff,
  getPermissions,
  getStaffs,
  updateStaff,
} from "./services";
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

function useInfiniteStaffs() {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: ["business", "staffs"],
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    placeholderData: keepPreviousData,
    queryFn: getStaffs(),
  });
}

function usePermissions() {
  return useQuery({
    queryKey: ["business", "staffs", "permissions"],
    queryFn: getPermissions(),
  });
}

function useCreateOrUpdateStaff({ isEditMode = false, onSuccess, onError }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: isEditMode ? updateStaff : createStaff,
    onSuccess(data) {
      queryClient.invalidateQueries({ queryKey: ["business", "staffs"] });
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
      queryClient.invalidateQueries({ queryKey: ["business", "staffs"] });
      onSuccess?.(data);
    },
  });
}

export {
  useCreateOrUpdateStaff,
  useInfiniteStaffs,
  usePermissions,
  useDeleteStaff,
};
