import { APPLOCK_STATUS, BUSINESS_IDX, TOKEN_KEY } from "@/data/constants";
import {
  createAppLock,
  disableAppLock,
  handleLogout,
  unlinkSocialAccount,
  unlockAppLock,
  updateUserInfo,
} from "@/services/user";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import Cookies from "js-cookie";
import { useRouter } from "next/router";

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

      localStorage.removeItem("isMultiusersVideo");
      router.push("/login");
    },
    onError: (error) => {
      console.log({ error });
    },
  });
}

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

function useCreateAppLock({ onSuccess, onError }) {
  return useMutation({
    mutationFn: createAppLock,
    onSuccess: (data) => {
      onSuccess?.(data);
    },
    onError(error) {
      onError?.(error);
    },
  });
}

function useUnlockAppLock({ onSuccess, onError } = {}) {
  return useMutation({
    mutationFn: unlockAppLock,
    onSuccess: (data) => {
      onSuccess?.(data);
    },
    onError(error) {
      onError?.(error);
    },
  });
}

function useDisableAppLock({ onSuccess, onError }) {
  return useMutation({
    mutationFn: disableAppLock,
    onSuccess: (data) => {
      onSuccess?.(data);
    },
    onError(error) {
      onError?.(error);
    },
  });
}

function useEncryptData({ onSuccess } = {}) {
  return useMutation({
    mutationFn: async (data) => {
      const response = await axios.post(
        `${window.location.origin}/api/encrypt`,
        data
      );
      return response.data;
    },
    onSuccess: (data) => {
      Cookies.set(APPLOCK_STATUS, data.encrypted);
      onSuccess?.(data);
    },
  });
}

function useUnlinkSocialAccount(options) {
  return useMutation({
    mutationFn: unlinkSocialAccount,
    ...options,
  });
}

export {
  useEncryptData,
  useUpdateUser,
  useLogout,
  useCreateAppLock,
  useDisableAppLock,
  useUnlockAppLock,
  useUnlinkSocialAccount,
};
