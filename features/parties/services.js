import { authAxios } from "@/lib/axios";

async function createParty({ formData, params }) {
  const response = await authAxios.post("/parties/", formData, { params });
  return response.data;
}

function updateParty(idx) {
  return async ({ formData, params }) => {
    const response = await authAxios.patch(`/parties/${idx}/`, formData, {
      params,
    });
    return response.data;
  };
}

async function deleteParty(idx) {
  const response = await authAxios.delete(`/parties/${idx}/`);
  return response.data;
}

function getPartiesList(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/parties/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}

function getPartiesSearchList(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/parties/search-parties/", {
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

async function getPartyCategories(params) {
  const response = await authAxios.get("/party-categories/", { params });
  return response.data;
}

// party category related services
async function createPartyCategory(payload) {
  const response = await authAxios.post("/party-categories/", payload);
  return response.data;
}

async function updatePartyCategory({ idx, ...payload }) {
  const response = await authAxios.patch(`/party-categories/${idx}/`, payload);
  return response.data;
}

async function deletePartyCategory(idx) {
  const response = await authAxios.delete(`/party-categories/${idx}/`);
  return response.data;
}

// share code
async function enableShareLinkAndGenerateShareCode(idx) {
  const response = await authAxios.get(`/parties/${idx}/share-code/`);
  return response.data;
}

async function changeShareCode(idx) {
  const response = await authAxios.get(`/parties/${idx}/change-share-code/`);
  return response.data;
}

// party settings
function updatePartySettings(businessIdx) {
  return async (payload) => {
    const response = await authAxios.patch(
      `/business/${businessIdx}/party-settings/`,
      payload,
    );
    return response.data;
  };
}

function deletePartySettingCustomField(businessIdx) {
  return async (payload) => {
    const response = await authAxios.post(
      `/business/${businessIdx}/delete-party-settings-custom-field/`,
      payload,
    );
    return response.data;
  };
}

function partyBulkCreate(params) {
  return async (payload) => {
    const response = await authAxios.post(`/party-bulk-create/`, payload, {
      params,
    });
    return response.data;
  };
}

async function updatePartyOpeningBalance({ partyId, ...payload }) {
  const response = await authAxios.patch(
    `/parties/${partyId}/update-opening-balance/`,
    payload,
  );
  return response.data;
}

async function deletePartyOpeningBalance(idx) {
  const response = await authAxios.delete(
    `/parties/${idx}/delete-opening-balance/`,
  );
  return response.data;
}

async function createPartyAdjustments(payload) {
  const response = await authAxios.post("/party-adjustments/", payload);
  return response.data;
}

async function updatePartyAdjustments(payload) {
  // Support both FormData ({ idx, formData }) and plain object payloads ({ idx, ...rest })
  const isFormDataPayload =
    payload &&
    typeof payload === "object" &&
    payload.formData instanceof FormData;
  const idx = payload.idx;
  const body = isFormDataPayload
    ? payload.formData
    : (() => {
        const { idx: _omit, ...rest } = payload;
        return rest;
      })();
  const response = await authAxios.patch(`/party-adjustments/${idx}/`, body);
  return response.data;
}

async function deletePartyAdjustments(idx) {
  const response = await authAxios.delete(`/party-adjustments/${idx}/`);
  return response.data;
}

export {
  getPartiesList,
  getPartiesSearchList,
  getPartyDetail,
  getPartyCategories,
  createParty,
  updateParty,
  updatePartySettings,
  createPartyCategory,
  updatePartyCategory,
  changeShareCode,
  deleteParty,
  deletePartyCategory,
  deletePartySettingCustomField,
  partyBulkCreate,
  updatePartyOpeningBalance,
  deletePartyOpeningBalance,
  enableShareLinkAndGenerateShareCode,
  createPartyAdjustments,
  updatePartyAdjustments,
  deletePartyAdjustments,
};
