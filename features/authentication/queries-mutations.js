import { useRouter } from "next/router";
import { googleLogin, handleLogout, otpLogin } from "./services";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  AMOUNT_VISIBILITY_KEY,
  APPLOCK_STATUS,
  BUSINESS_IDX,
  TOKEN_KEY,
} from "@/data/constants";
import Cookies from "js-cookie";

function useLogout() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: handleLogout,
    onSuccess: () => {
      queryClient.clear();
      Cookies.remove(BUSINESS_IDX);
      Cookies.remove(TOKEN_KEY);
      Cookies.remove(APPLOCK_STATUS);
      localStorage.removeItem(AMOUNT_VISIBILITY_KEY);
      localStorage.removeItem("isMultiusersVideo");
      router.push("/login");
    },
    onError: (error) => {
      console.log({ error });
    },
  });
}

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

export { useOtpLogin, useLoginViaGoogle, useLogout };
