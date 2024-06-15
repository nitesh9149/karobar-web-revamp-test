import { axios } from "@/lib/axios";
import { sleep } from "@/utils";

async function googleLogin(payload) {
  const response = await axios.post("/oauth/google/", payload);
  return response.data;
}

async function otpLogin(payload) {
  await sleep(5000);
  const response = await axios.post("/oauth/otp-login/", payload);
  return response.data;
}

async function sendOtpRequest(payload) {
  const response = await axios.post("/oauth/otp-request/", payload);
  return response.data;
}

export { otpLogin, sendOtpRequest, googleLogin };
