import { googleLogin, otpLogin } from "./services";
import { useMutation } from "@tanstack/react-query";

function useOtpLogin({ onSuccess, onError = {} }) {
  return useMutation({
    mutationFn: otpLogin,
    onSuccess: (data) => {
      onSuccess?.(data);
    },
    onError: (error) => {
      onError?.(error);
    },
  });
}

function useLoginViaGoogle({ onSuccess, onError = {} }) {
  return useMutation({
    mutationFn: googleLogin,
    onSuccess: (data) => {
      onSuccess?.(data);
    },
    onError: (error) => {
      onError?.(error);
    },
  });
}

export { useOtpLogin, useLoginViaGoogle };
