import { APPLOCK_STATUS, BUSINESS_IDX, TOKEN_KEY } from "@/data/constants";
import {
  createAppLock,
  disableAppLock,
  handleLogout,
  unlockAppLock,
  updateUserInfo,
} from "@/services/user";
import { useMutation, useQueryClient } from "@tanstack/react-query";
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
      router.push("/login?clientRedirect=true");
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

function useUnlockAppLock({ onSuccess, onError }) {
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

export {
  useUpdateUser,
  useLogout,
  useCreateAppLock,
  useDisableAppLock,
  useUnlockAppLock,
};
