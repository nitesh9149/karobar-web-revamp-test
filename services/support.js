import { authAxios } from "@/lib/axios";

function getFaqs(params) {
  return async () => {
    const response = await authAxios.get("/support/faqs/", {
      params: { ...params },
    });
    return response.data;
  };
}
function getFaqsCategories(params) {
  return async () => {
    const response = await authAxios.get("/support/faq-categories/", {
      params: { ...params },
    });
    return response.data;
  };
}
export { getFaqs, getFaqsCategories };
