import { authAxios } from "@/lib/axios";

async function verifyCoupon(payload) {
  const response = await authAxios.post(
    "/subscription/payments/verify-coupon/",
    payload
  );
  return response.data;
}

function getPackages(params) {
  return async () => {
    const response = await authAxios.get("/subscription/packages/", { params });
    return response.data;
  };
}

async function createPayment(payload) {
  const response = await authAxios.post("/subscription/payments/", payload);
  return response.data;
}

export { verifyCoupon, getPackages, createPayment };
