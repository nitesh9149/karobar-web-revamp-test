import { authFetch } from "@/lib/fetch";

async function getBusinessList() {
  const response = await authFetch("/business/");
  return response.results;
}

async function getBusinessCategories() {
  return await authFetch("/business/categories/");
}

async function createBusiness(payload) {
  return await authFetch("/business/", { data: payload });
}

export { getBusinessCategories, getBusinessList, createBusiness };
