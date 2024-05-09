import { BUSINESS_IDX } from "@/data/constants";
import { authAxios } from "@/lib/axios";
import Cookies from "js-cookie";

async function getPaymentList(params) {
  const businessId = Cookies.get(BUSINESS_IDX);
  const response = await authAxios.get("/transactions/", {
    params,
    headers: {
      "X-Business-Idx": businessId,
    },
  });
  return response.data;
}

async function getSerialNumbers() {
  const businessId = Cookies.get(BUSINESS_IDX);
  const response = await authAxios.get("/transactions/last-serial-numbers/", {
    headers: {
      "X-Business-Idx": businessId,
    },
  });
  return response.data;
}

export { getPaymentList, getSerialNumbers };
