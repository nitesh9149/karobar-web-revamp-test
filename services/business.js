import { useBusiness } from "@/context/business";
import { BUSINESS_IDX } from "@/data/constants";
import { authAxios } from "@/lib/axios";
import Cookies from "js-cookie";

async function getBusinessList() {
  const response = await authAxios.get("/business/");
  return response.data.results;
}

async function getBusinessDetail(id) {
  const response = await authAxios.get(`/business/${id}/`);
  return response.data;
}

async function getBusinessCategories() {
  const response = await authAxios.get("/business/categories/");
  return response.data;
}

async function getBusinessAccounts() {
  const businessId = Cookies.get(BUSINESS_IDX);
  const response = await authAxios.get("/business-accounts/", {
    headers: {
      "X-Business-Idx": businessId,
    },
  });
  console.log({ response });
  return response.data;
}

async function createBusiness(payload) {
  const response = await authAxios.post("/business/", payload);
  return response.data;
}

async function updateBusinessInfo(formData) {
  const response = await authAxios.patch(
    `/business/${formData.get("idx")}/`,
    formData
  );
  return response.data;
}

export {
  getBusinessCategories,
  getBusinessAccounts,
  getBusinessList,
  createBusiness,
  updateBusinessInfo,
  getBusinessDetail,
};
