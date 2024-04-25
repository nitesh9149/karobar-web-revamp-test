import { axios } from "@/lib/axios";

async function googleLogin(payload) {
  const response = await axios.post("/oauth/google/", payload);
  return response.data;
}

async function otpLogin(payload) {
  const response = await axios.post("/oauth/otp-login/", payload);
  return response.data;
}

async function sendOtpRequest(payload) {
  const response = await axios.post("/oauth/otp-request/", {
    ...payload,
    country: "np",
  });
  return response.data;
}

export { otpLogin, sendOtpRequest, googleLogin };
