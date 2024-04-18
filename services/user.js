import { authAxios } from "@/lib/axios";

async function handleLogout() {
  const response = await authAxios.post("/oauth/sessions/logout/");
  return response.data;
}

async function updateUserInfo(payload) {
  return await authAxios.patch("/user/update/", payload);
}

async function unlinkSocialAccount(payload) {
  return await authAxios.post("/oauth/social-unlink/", payload);
}

async function sendOtpRequest(payload) {
  return await authAxios.post("/oauth/otp-request/", {
    ...payload,
    country: "np",
  });
}

export { updateUserInfo, unlinkSocialAccount, sendOtpRequest, handleLogout };
