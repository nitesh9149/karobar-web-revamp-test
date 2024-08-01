import { APPLOCK_STATUS } from "@/data/constants";
import {
  createAppLock,
  disableAppLock,
  unlinkSocialAccount,
  unlockAppLock,
  updateUserInfo,
} from "./services";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import Cookies from "js-cookie";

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
  useCreateAppLock,
  useDisableAppLock,
  useUnlockAppLock,
  useUnlinkSocialAccount,
};
