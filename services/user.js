import { authFetch, customFetch } from "@/lib/fetch";

async function updateUserInfo(payload) {
  const response = await authFetch("/user/update/", {
    method: "PATCH",
    data: payload,
  });
  console.log({ response });
  return response;
}

async function unlinkSocialAccount(payload) {
  return await authFetch("/oauth/social-unlink/", { data: payload });
}

async function sendOtpRequest(payload) {
  const response = await customFetch("/oauth/otp-request/", {
    data: { ...payload, country: "np" },
  });
  return response;
}

export { updateUserInfo, unlinkSocialAccount, sendOtpRequest };
