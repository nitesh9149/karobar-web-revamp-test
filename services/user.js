import { authAxios } from "@/lib/axios";

async function handleLogout() {
  const response = await authAxios.post("/oauth/sessions/logout/");
  return response.data;
}

async function updateUserInfo(payload) {
  const response = await authAxios.patch("/user/update/", payload);
  return response.data;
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
