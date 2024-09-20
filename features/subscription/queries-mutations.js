import { useMutation } from "@tanstack/react-query";
import { verifyCoupon } from "./services";

function useVerifyCoupon({ onSuccess, onError }) {
  return useMutation({
    mutationFn: verifyCoupon,
    onSuccess(data) {
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError(errorResponse);
    },
  });
}

export { useVerifyCoupon };
