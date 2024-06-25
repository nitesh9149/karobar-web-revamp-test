import { updateUserInfo } from "@/services/user";
import { useMutation } from "@tanstack/react-query";

function useUpdateUser({ onSuccess, onError } = {}) {
  return useMutation({
    mutationFn: updateUserInfo,
    onSuccess: (data) => {
      onSuccess?.(data);
    },
    onError: (error) => {
      onError?.(error);
    },
  });
}

export { useUpdateUser };
