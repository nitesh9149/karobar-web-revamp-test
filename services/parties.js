import { authAxios } from "@/lib/axios";

function getPartiesList(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/parties/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}

function getPartyDetail(idx) {
  return async () => {
    const response = await authAxios.get(`/parties/${idx}/`);
    return response.data;
  };
}

async function getPartyCategories() {
  const response = await authAxios.get("/party-categories/");
  return response.data;
}

async function changeShareCode(idx) {
  const response = await authAxios.get(`/parties/${idx}/change-share-code/`);
  return response.data;
}

async function createPartyCategory(payload) {
  const response = await authAxios.post("/party-categories/", payload);
  return response.data;
}

async function updatePartyCategory({ idx, ...payload }) {
  const response = await authAxios.patch(`/party-categories/${idx}/`, payload);
  return response.data;
}

function updateParty(idx) {
  return async (formData) => {
    const response = await authAxios.patch(`/parties/${idx}/`, formData);
    return response.data;
  };
}

async function createParty(formData) {
  const response = await authAxios.post("/parties/", formData);
  return response.data;
}

async function deletePartyCategory(idx) {
  const response = await authAxios.delete(`/party-categories/${idx}/`);
  return response.data;
}

async function deleteParty(idx) {
  const response = await authAxios.delete(`/parties/${idx}/`);
  return response.data;
}

export {
  getPartiesList,
  getPartyDetail,
  getPartyCategories,
  createParty,
  updateParty,
  createPartyCategory,
  updatePartyCategory,
  changeShareCode,
  deleteParty,
  deletePartyCategory,
};
