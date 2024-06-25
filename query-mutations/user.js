import { BUSINESS_IDX, TOKEN_KEY } from "@/data/constants";
import { handleLogout, updateUserInfo } from "@/services/user";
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

export { useUpdateUser, useLogout };
