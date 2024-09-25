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
    const response = await authAxios.get("/support-tickets/", {
      params: { ...params },
    });
    return response.data;
  };
}

function getTicketsDetail(idx) {
  return async () => {
    const response = await authAxios.get(`/support-tickets/${idx}/`);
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

async function createTicket(payload) {
  const response = await authAxios.post("/support-tickets/", payload);
  return response.data;
}

async function sendFeedback(payload) {
  const response = await authAxios.post("/support/feedbacks/", payload);
  return response.data;
}
async function requestCallback(payload) {
  const response = await authAxios.post("/callback-requests/", payload);
  return response.data;
}

function getTutorials(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/support/tutorials/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}
function getFeaturedTutorials(params) {
  return async () => {
    const response = await authAxios.get("/support/tutorials/featured/", {
      params: { ...params },
    });
    return response.data;
  };
}
function getTutorialCategories(params) {
  return async () => {
    const response = await authAxios.get("/support/tutorial-categories/", {
      params: { ...params },
    });
    response.data?.results.unshift({
      idx: "all-videos",
      title: "All Videos",
    });
    return response.data;
  };
}
export {
  getFaqs,
  getFaqsCategories,
  getFaqCategoryDetail,
  getTickets,
  sendFeedback,
  requestCallback,
  getContactInfo,
  createTicket,
  getTutorials,
  getTutorialCategories,
  getFeaturedTutorials,
  getTicketsDetail,
};
