import { authAxios } from "@/lib/axios";

async function updateUserInfo(payload) {
  const response = await authAxios.patch("/user/update/", payload);
  return response.data;
}

async function unlinkSocialAccount(payload) {
  const response = await authAxios.post("/oauth/social-unlink/", payload);
  return response.data;
}

export { updateUserInfo, unlinkSocialAccount };
