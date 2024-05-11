import { BUSINESS_IDX } from "@/data/constants";
import { authAxios } from "@/lib/axios";
import Cookies from "js-cookie";

const businessId = Cookies.get(BUSINESS_IDX);

async function getPaymentList(payload) {
  const response = await authAxios.get("/transactions/", {
    payload,
    headers: {
      "X-Business-Idx": businessId,
    },
  });
  return response.data;
}

async function getPaymentDetail(id) {
  const response = await authAxios.get(`/transactions/${id}/`, {
    headers: {
      "X-Business-Idx": businessId,
    },
  });
  return response.data;
}

async function postPayment(formData) {
  console.log("post");
  const response = await authAxios.post(`/payments/`, formData, {
    headers: {
      "X-Business-Idx": businessId,
    },
  });
  return response.data;
}

async function updatePayment({ id, formData }) {
  const response = await authAxios.patch(`/payments/${id}/`, formData, {
    headers: {
      "X-Business-Idx": businessId,
    },
  });
  return response.data;
}

async function deletePayment(id) {
  const response = await authAxios.delete(`/payments/${id}/`, {
    headers: {
      "X-Business-Idx": businessId,
    },
  });
  return response.data;
}

export {
  getPaymentList,
  getPaymentDetail,
  postPayment,
  updatePayment,
  deletePayment,
};
