import { authAxios } from "@/lib/axios";

async function getBusinessList() {
  const response = await authAxios.get("/business/");
  return response.data.results;
}

function getBusinessDetail(id) {
  return async () => {
    const response = await authAxios.get(`/business/${id}/`);
    return response.data;
  };
}

async function getBusinessCategories() {
  const response = await authAxios.get("/business/categories/");
  return response.data;
}
async function getBusinessAccounts() {
  const response = await authAxios.get("/business-accounts/search-accounts/");
  return response.data;
}

async function getAllBusinessAccounts() {
  const response = await authAxios.get("/business-accounts/search-accounts/");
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
  getAllBusinessAccounts,
};
