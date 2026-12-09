import { authAxios } from "@/lib/axios";

async function verifyCoupon(payload) {
  const response = await authAxios.post(
    "/subscription/payments/verify-coupon/",
    payload,
  );
  return response.data;
}

function getPackages(params) {
  return async () => {
    const response = await authAxios.get("/subscription/packages/", { params });
    return response.data;
  };
}

function getPackageDetail(idx, params) {
  return async () => {
    const response = await authAxios.get(`/subscription/packages/${idx}/`, {
      params,
    });
    return response.data;
  };
}

function getPayments(params) {
  return async () => {
    const response = await authAxios.get("/subscription/payments/", { params });
    return response.data;
  };
}

function getTestimonials() {
  return async () => {
    const response = await authAxios.get("/subscription/configs/testimonials/");
    return response.data;
  };
}

function getOffers() {
  return async () => {
    const response = await authAxios.get("/subscription/configs/offers/");
    return response.data;
  };
}

function getProPlan(params) {
  return async () => {
    const response = await authAxios.get("/subscription/packages/pro-plan/", {
      params,
    });
    return response.data;
  };
}

async function createPayment(payload) {
  const response = await authAxios.post(
    "/subscription/payments/?render_type=json/html",
    payload,
  );
  return response.data;
}

async function verifyKhalti(payload) {
  const response = await authAxios.post(
    `/subscription/payments/${payload.purchaseOrderId}/verify-khalti/`,
    { pidx: payload.pidx },
  );
  return response.data;
}

async function verifyEsewa(payload) {
  const response = await authAxios.post(
    `/subscription/payments/${payload.paymentId}/verify-esewa/`,
    { token: payload.paymentData },
  );
  return response.data;
}

async function verifyTazapay(payload) {
  const response = await authAxios.post(
    `/subscription/payments/${payload.paymentIdx}/verify-web-tazapay/`,
    { payment_id: payload.paymentIdx },
  );
  return response.data;
}

async function verifyFlutterwave(payload) {
  const response = await authAxios.post(
    `/subscription/payments/${payload.paymentIdx}/verify-flutterwave/`,
    { transaction_id: payload.transactionId, tx_ref: payload.txRef },
  );
  return response.data;
}

// payment_id is the paymentID bKash appends to its redirect; the backend
// queries bKash for the real status rather than trusting the redirect's
async function verifyBkash(payload) {
  const response = await authAxios.post(
    `/subscription/payments/verify-bkash/`,
    { payment_id: payload.paymentId },
  );
  return response.data;
}

async function verifyConnectIps(payload) {
  const response = await authAxios.post(
    `/subscription/payments/verify-connect-ips/`,
    { txnid: payload.txnid },
  );
  return response.data;
}

async function verifyFonepayQr(payload) {
  const response = await authAxios.post(
    `/subscription/payments/verify-fonepay-qr/`,
    { txnid: payload.txnid },
  );
  return response.data;
}

async function activateTrial(payload) {
  const response = await authAxios.post(
    `/subscription/payments/activate-trial/`,
    payload,
  );
  return response.data;
}

function getTrialPackage(params) {
  return async () => {
    const response = await authAxios.get(
      "/subscription/packages/trial-package/",
      {
        params,
      },
    );
    return response.data;
  };
}

export {
  verifyCoupon,
  getPackages,
  getPackageDetail,
  getPayments,
  createPayment,
  verifyKhalti,
  verifyEsewa,
  activateTrial,
  getTestimonials,
  getOffers,
  getProPlan,
  verifyTazapay,
  verifyFlutterwave,
  verifyBkash,
  verifyConnectIps,
  getTrialPackage,
  verifyFonepayQr,
};
