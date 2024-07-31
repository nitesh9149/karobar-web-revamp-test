import { authAxios } from "@/lib/axios";

function getGreetingCards(params) {
  return async () => {
    const response = await authAxios.get(
      "/engagements/greeting-card-categories/",
      {
        params: { ...params },
      }
    );
    return response.data;
  };
}
function getGreetingCardsDetail(slug) {
  return async () => {
    const response = await authAxios.get(
      `/engagements/greeting-cards/${slug}/`
    );
    return response.data;
  };
}

export {
  getGreetingCards,
  getGreetingCardsDetail,
  
};
