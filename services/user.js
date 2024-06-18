import { authAxios } from "@/lib/axios";
import { sleep } from "@/utils";

async function handleLogout() {
  const response = await authAxios.post("/oauth/sessions/logout/");
  return response.data;
}

async function updateUserInfo(payload) {
  await sleep(2000);
  console.log("queryFn executed");
  const response = await authAxios.patch("/user/", payload);
  return response.data;
}

async function unlinkSocialAccount(payload) {
  return await authAxios.post("/oauth/social-unlink/", payload);
}

export { updateUserInfo, unlinkSocialAccount, handleLogout };
