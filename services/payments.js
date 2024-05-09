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

async function postPayment(formData) {
  console.log("mutation called");
  const response = await authAxios.post("/payments/", formData, {
    headers: {
      "X-Business-Idx": businessId,
    },
  });
  return response.data;
}

export { getPaymentList, postPayment };
