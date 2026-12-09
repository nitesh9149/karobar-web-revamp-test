import { useMutation, useQuery } from "@tanstack/react-query";
import {
  activateTrial,
  createPayment,
  getOffers,
  getPackageDetail,
  getPackages,
  getPayments,
  getProPlan,
  getTestimonials,
  getTrialPackage,
  verifyBkash,
  verifyConnectIps,
  verifyCoupon,
  verifyEsewa,
  verifyFlutterwave,
  verifyFonepayQr,
  verifyKhalti,
  verifyTazapay,
} from "./services";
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
    staleTime: 1000 * 60 * 30,
  });
}

function usePackageDetail(idx, params = {}) {
  const [language] = useLanguage();
  const user = useUserStore((state) => state.user);
  params.country = user?.country.code;
  params.language = language.languageCode;
  return useQuery({
    queryKey: ["subscription", "packages", "detail", params],
    queryFn: getPackageDetail(idx, params),
  });
}

function usePayments() {
  return useQuery({
    queryKey: ["subscription", "payments", "list"],
    queryFn: getPayments(),
  });
}

function useTestimonials() {
  return useQuery({
    queryKey: ["subscription", "testimonials", "list"],
    queryFn: getTestimonials(),
    staleTime: 1000 * 60 * 60,
  });
}

function useOffers() {
  return useQuery({
    queryKey: ["subscription", "offers", "list"],
    queryFn: getOffers(),
    staleTime: 1000 * 60 * 30,
  });
}

function useProPlan(params = {}) {
  const [language] = useLanguage();
  const user = useUserStore((state) => state.user);
  params.country = user?.country.code;
  params.language = language.languageCode;

  return useQuery({
    queryKey: ["subscription", "packages", "pro-plan", "list", params],
    queryFn: getProPlan(params),
    staleTime: 1000 * 60 * 30,
  });
}

function useCreatePayment({ onSuccess, onError, params = {} }) {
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

function useVerifyKhalti({ onSuccess, onError }) {
  return useMutation({
    mutationFn: verifyKhalti,
    onSuccess(data) {
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError(errorResponse);
    },
  });
}

function useVerifyEsewa({ onSuccess, onError }) {
  return useMutation({
    mutationFn: verifyEsewa,
    onSuccess(data) {
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError(errorResponse);
    },
  });
}

function useVerifyTazapay({ onSuccess, onError }) {
  return useMutation({
    mutationFn: verifyTazapay,
    onSuccess(data) {
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError(errorResponse);
    },
  });
}

function useVerifyFlutterwave({ onSuccess, onError }) {
  return useMutation({
    mutationFn: verifyFlutterwave,
    onSuccess(data) {
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError?.(errorResponse);
    },
  });
}

function useVerifyBkash({ onSuccess, onError }) {
  return useMutation({
    mutationFn: verifyBkash,
    onSuccess(data) {
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError?.(errorResponse);
    },
  });
}

function useVerifyConnectIps({ onSuccess, onError }) {
  return useMutation({
    mutationFn: verifyConnectIps,
    onSuccess(data) {
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError(errorResponse);
    },
  });
}

function useVerifyFonepayQr({ onSuccess, onError }) {
  return useMutation({
    mutationFn: verifyFonepayQr,
    onSuccess(data) {
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError(errorResponse);
    },
  });
}

function useActivateTrial({ onSuccess, onError }) {
  return useMutation({
    mutationFn: activateTrial,
    onSuccess(data) {
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError(errorResponse);
    },
  });
}

function useTrialPackage(params = {}) {
  const [language] = useLanguage();
  const user = useUserStore((state) => state.user);
  params.country = user?.country.code;
  params.language = language.languageCode;

  return useQuery({
    queryKey: ["subscription", "packages", "trial-package", "list", params],
    queryFn: getTrialPackage(params),
    staleTime: 1000 * 60 * 30,
  });
}

export {
  useVerifyCoupon,
  usePackages,
  usePayments,
  useCreatePayment,
  useVerifyKhalti,
  usePackageDetail,
  useVerifyEsewa,
  useActivateTrial,
  useTestimonials,
  useOffers,
  useProPlan,
  useVerifyTazapay,
  useVerifyFlutterwave,
  useVerifyBkash,
  useVerifyConnectIps,
  useTrialPackage,
  useVerifyFonepayQr,
};
