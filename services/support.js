import { authAxios } from "@/lib/axios";

function getFaqs(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/support/faqs/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}
function getFaqsCategories(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/support/faq-categories/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}
function getFaqCategoryDetail(idx, params) {
  return async () => {
    const response = await authAxios.get(`/support/faq-categories/${idx}/`, {
      params: { ...params },
    });
    return response.data;
  };
}
function getTickets(params) {
  return async () => {
    const response = await authAxios.get("/support/tickets/", {
      params: { ...params },
    });
    return response.data;
  };
}
function getContactInfo(params) {
  return async () => {
    const response = await authAxios.get("/support/contact-info/", {
      params: { ...params },
    });
    return response.data;
  };
}
async function sendFeedback(payload) {
  const response = await authAxios.post("/support/feedbacks/", payload);
  return response.data;
}
async function requestCallback(payload) {
  const response = await authAxios.post("/support/callback-requests/", payload);
  return response.data;
}
export {
  getFaqs,
  getFaqsCategories,
  getFaqCategoryDetail,
  getTickets,
  sendFeedback,
  requestCallback,
  getContactInfo
};
