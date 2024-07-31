import { authAxios } from "@/lib/axios";

async function getUser() {
  const response = await authAxios.get("/user/");
  return response.data;
}

async function updateUserInfo(payload) {
  const response = await authAxios.patch("/user/", payload);
  return response.data;
}

async function handleLogout() {
  const response = await authAxios.post("/oauth/sessions/logout/");
  return response.data;
}

async function unlinkSocialAccount(payload) {
  return await authAxios.post("/oauth/social-unlink/", payload);
}

async function createAppLock(payload) {
  const response = await authAxios.post("/oauth/app-lock/", payload);
  return response.data;
}

async function unlockAppLock(payload) {
  const response = await authAxios.post("/oauth/app-lock/unlock/", payload);
  return response.data;
}

async function disableAppLock(payload) {
  const response = await authAxios.post("/oauth/app-lock/disable/", payload);
  return response.data;
}

export {
  getUser,
  updateUserInfo,
  unlinkSocialAccount,
  handleLogout,
  createAppLock,
  unlockAppLock,
  disableAppLock,
};
