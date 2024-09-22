import { useMutation, useQuery } from "@tanstack/react-query";
import { createPayment, getPackages, verifyCoupon } from "./services";
import { useUserStore } from "@/stores/user";
import { useLanguage } from "@/hooks/use-language";

function usePackages(params = {}) {
  const [language] = useLanguage();
  const user = useUserStore((state) => state.user);
  params.country = user?.country.code;
  params.language = language.languageCode;

  return useQuery({
    queryKey: ["subscription", "packages", "list", params],
    queryFn: getPackages(params),
  });
}

function usePayment({ onSuccess, onError }) {
  return useMutation({
    mutationFn: createPayment,
    onSuccess(data) {
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError(errorResponse);
    },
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

export { useVerifyCoupon, usePackages, usePayment };
