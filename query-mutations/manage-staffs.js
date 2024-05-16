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

function useCreateStaff({ onSuccess, onError }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createStaff,
    onSuccess(data) {
      queryClient.invalidateQueries({ queryKey: ["staffs"] });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError(errorResponse);
    },
  });
}

function useUpdateStaff({ onSuccess, onError }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateStaff,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["staffs"] });
      onSuccess?.(data);
    },

    onError: (error) => {
      onError?.(error);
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
  useCreateStaff,
  useUpdateStaff,
  useStaffs,
  usePermissions,
  useDeleteStaff,
};
