import { useBusiness } from "@/context/business";
import {
  createStaff,
  deleteStaff,
  getPermissions,
  getStaffs,
  updateStaff,
} from "@/services/manage-staffs";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

function useStaffs() {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["staffs", business.idx],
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

export { useCreateOrUpdateStaff, useStaffs, usePermissions, useDeleteStaff };
