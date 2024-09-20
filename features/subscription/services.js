import { authAxios } from "@/lib/axios";

async function verifyCoupon(payload) {
  const response = await authAxios.post(
    "/subscription/payments/verify-coupon/",
    payload
  );
  return response.data;
}

export { verifyCoupon };
