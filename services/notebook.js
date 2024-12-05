import { authAxios } from "@/lib/axios";

function getNotebook(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/engagements/notebooks/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}

function getNotebookDetail(idx) {
  return async () => {
    const response = await authAxios.get(`/engagements/notebooks/${idx}/`);
    return response.data;
  };
}
async function createNotebook(payload) {
  const response = await authAxios.post(`/engagements/notebooks/`, payload);
  return response.data;
}

function updateNotebook(idx) {
  return async (payload) => {
    const response = await authAxios.patch(
      `/engagements/notebooks/${idx}/`,
      payload
    );
    return response.data;
  };
}
async function deleteNotebook(idx) {
  const response = await authAxios.delete(`/engagements/notebooks/${idx}/`);
  return response.data;
}
export {
  getNotebook,
  createNotebook,
  updateNotebook,
  getNotebookDetail,
  deleteNotebook,
};
