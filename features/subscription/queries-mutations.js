import { useMutation } from "@tanstack/react-query";
import { getPackages, verifyCoupon } from "./services";

function usePackages(params) {
  return useQuery({
    queryKey: ["subscription", "packages", "list", params],
    queryFn: getPackages(params),
  });
}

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

export { useVerifyCoupon, usePackages };
