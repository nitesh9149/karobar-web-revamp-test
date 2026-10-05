import { authAxios } from "@/lib/axios";

async function getBusinessList() {
  const response = await authAxios.get("/business/");
  return response.data.results;
}

async function getBusinessDetailWithRolesAndPermissions(id) {
  const response = await authAxios.get(
    `/business/${id}/roles-and-permissions/`,
  );
  return response.data;
}

async function getBusinessDetail(id) {
  const response = await authAxios.get(`/business/${id}/`);
  return response.data;
}

async function getBusinessCategories() {
  const response = await authAxios.get("/business/categories/");
  return response.data;
}

async function createBusiness(payload) {
  const response = await authAxios.post("/business/", payload);
  return response.data;
}

async function deleteBusiness(businessIdx) {
  const response = await authAxios.delete(`/business/${businessIdx}/`);
  return response.data;
}

async function updateBusinessInfo(formData) {
  const businessIdx = formData.get("idx");
  const response = await authAxios.patch(`/business/${businessIdx}/`, formData);
  return response.data;
}

async function closeBook(payload) {
  const businessIdx = payload?.idx;
  const response = await authAxios.post(
    `/business/${businessIdx}/close-book/`,
    payload,
  );
  return response.data;
}

async function bookClosureStatus(idx) {
  const response = await authAxios.get(`/business/${idx}/book-closure-status/`);
  return response.data;
}

async function archiveBusiness(idx) {
  const response = await authAxios.post(`/business/${idx}/archive-business/`);
  return response.data;
}

async function getArchiveBusinesses() {
  const response = await authAxios.get(`/business/archived-businesses/`);
  return response.data;
}

function addItemWiseTax(businessIdx) {
  return async (payload) => {
    const response = await authAxios.post(
      `/business/${businessIdx}/add-item-wise-tax/`,
      payload,
    );
    return response.data;
  };
}

export {
  getBusinessCategories,
  getBusinessList,
  createBusiness,
  updateBusinessInfo,
  deleteBusiness,
  getBusinessDetail,
  getBusinessDetailWithRolesAndPermissions,
  closeBook,
  archiveBusiness,
  bookClosureStatus,
  getArchiveBusinesses,
  addItemWiseTax,
};
