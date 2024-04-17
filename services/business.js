import { authAxios } from "@/lib/axios";

async function getBusinessList() {
  const response = await authAxios.get("/business/");
  return response.data.results;
}

async function getBusinessCategories() {
  const response = await authAxios("/business/categories/");
  return response.data;
}

async function createBusiness() {
  return await authAxios("/business/", payload);
}

export { getBusinessCategories, getBusinessList, createBusiness };
