import { appleLogin, googleLogin, handleLogout, otpLogin } from "./services";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  AMOUNT_VISIBILITY_KEY,
  APPLOCK_STATUS,
  BUSINESS_IDX,
  FEATURE_SETTING_KEY,
  PREFERENCES_KEY,
  SIDEBAR_KEY,
  STAFF_ROLES,
  TOKEN_KEY,
  TRANSACTION_SETTINGS_KEY,
} from "@/data/constants";
import Cookies from "js-cookie";
import { useUserStore } from "@/stores/user";
import mixpanel from "@/lib/mixpanel";

function useLogout() {
  const queryClient = useQueryClient();
  const reset = useUserStore((state) => state.reset);

  return useMutation({
    mutationFn: handleLogout,
    onSuccess: () => {
      reset();

      mixpanel.reset();
      queryClient.clear();

      Cookies.remove(BUSINESS_IDX);
      Cookies.remove(TOKEN_KEY);
      Cookies.remove(TOKEN_KEY, {
        domain: process.env.NEXT_PUBLIC_COOKIE_DOMAIN,
      });
      Cookies.remove(APPLOCK_STATUS);

      localStorage.removeItem(SIDEBAR_KEY);
      localStorage.removeItem(PREFERENCES_KEY);
      localStorage.removeItem(AMOUNT_VISIBILITY_KEY);
      localStorage.removeItem(FEATURE_SETTING_KEY);
      localStorage.removeItem(TRANSACTION_SETTINGS_KEY);
      localStorage.removeItem(STAFF_ROLES);
      localStorage.removeItem(APPLOCK_STATUS);
      localStorage.removeItem("isMultiusersVideo");

      window.location.reload();
    },

    onError: (error) => {
      console.log({ error });
    },
  });
}

function useOtpLogin({ onSuccess, onError = {}, params = {} }) {
  return useMutation({
    mutationFn: (payload) => otpLogin(payload, params),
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

function useLoginViaApple(options) {
  return useMutation({
    mutationFn: appleLogin,
    ...options,
  });
}

export { useOtpLogin, useLoginViaGoogle, useLogout, useLoginViaApple };
