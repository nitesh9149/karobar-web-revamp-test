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

function getPayments(params) {
  return async () => {
    const response = await authAxios.get("/subscription/payments/", { params });
    return response.data;
  };
}

async function createPayment(payload) {
  const response = await authAxios.post("/subscription/payments/", payload);
  return response.data;
}

async function verifyKhalti(payload) {
  console.log("paylod", payload);
  const response = await authAxios.post(
    `/subscription/payments/${payload.purchaseOrderId}/verify-khalti/`,
    { pidx: payload.pidx }
  );
  return response.data;
}
export { verifyCoupon, getPackages, getPayments, createPayment, verifyKhalti };
