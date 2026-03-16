import { authAxios, axios } from "@/lib/axios";

async function handleLogout() {
  const response = await authAxios.post("/oauth/sessions/logout/");
  return response.data;
}

async function googleLogin(payload) {
  const response = await authAxios.post("/oauth/google/", payload);
  return response.data;
}

async function appleLogin(payload) {
  const response = await authAxios.post("/oauth/apple/", payload);
  return response.data;
}

async function otpLogin(payload, params) {
  const response = await authAxios.post(
    "/oauth/otp-login/?request_source=web",
    payload,
    { params },
  );
  return response.data;
}

async function sendOtpRequest(payload) {
  const response = await axios.post("/oauth/otp-request/", payload);
  return response.data;
}

export { otpLogin, sendOtpRequest, googleLogin, handleLogout, appleLogin };
