import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useBusiness } from "@/context/business";
import {
  getGreetingCards,
  getGreetingCardsDetail,
  getReminders,
} from "@/services/business-tools";

function useGreetingCards({ params } = {}) {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["greeting-card-categories", business.idx, params],
    queryFn: getGreetingCards(params),
    placeholderData: keepPreviousData,
  });
}
function useGreetingCardsDetail(slug) {
  return useQuery({
    queryKey: ["greeting-cards-detail", slug],
    queryFn: getGreetingCardsDetail(slug),
  });
}

function useReminders({ params } = {}) {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["reminders", business.idx, params],
    queryFn: getReminders(params),
    placeholderData: keepPreviousData,
  });
}
export { useGreetingCards, useGreetingCardsDetail, useReminders };
