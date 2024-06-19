import { authAxios } from "@/lib/axios";
import { sleep } from "@/utils";

function getPartiesList(params) {
  return async ({ pageParam }) => {
    await sleep(2000);
    const response = await authAxios.get("/parties/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}

function getPartiesSelectList(params) {
  return async () => {
    const response = await authAxios.get("/parties/", {
      params,
    });
    return response.data;
  };
}

function getPartyDetail(idx) {
  return async () => {
    // await sleep(5000);
    const response = await authAxios.get(`/parties/${idx}/`);
    return response.data;
  };
}

function getPartySettings(businessIdx) {
  return async function () {
    const response = await authAxios.get(
      `/business/${businessIdx}/party-settings/`
    );
    // return response.data;
    return null;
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

function updatePartySettings(businessIdx) {
  return async (payload) => {
    const response = await authAxios.patch(
      `/business/${businessIdx}/party-settings/`,
      payload
    );
    return response.data;
  };
}

async function createParty({ formData, params }) {
  const response = await authAxios.post("/parties/", formData, { params });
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

function deletePartySettingCustomField(businessIdx) {
  return async (payload) => {
    const response = await authAxios.post(
      `/business/${businessIdx}/delete-party-settings-custom-field/`,
      payload
    );
    return response.data;
  };
}

//for import data
async function getPartySampleData() {
  const response = await authAxios.get(`/party-bulk-create/`);
  return response.data;
}

function partyBulkCreate(params) {
  return async (payload) => {
    const response = await authAxios.post(`/party-bulk-create/`, payload, {
      params,
    });
    return response.data;
  };
}

export {
  getPartiesList,
  getPartiesSelectList,
  getPartyDetail,
  getPartyCategories,
  getPartySettings,
  createParty,
  updateParty,
  updatePartySettings,
  createPartyCategory,
  updatePartyCategory,
  changeShareCode,
  deleteParty,
  deletePartyCategory,
  deletePartySettingCustomField,
  getPartySampleData,
  partyBulkCreate,
};
