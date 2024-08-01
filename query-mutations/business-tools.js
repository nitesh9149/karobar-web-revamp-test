import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useBusiness } from "@/context/business";
import {
  getGreetingCards,
  getGreetingCardsDetail,
} from "@/services/business-tools";
import { useUserStore } from "@/stores/user";

function useGreetingCards({ params } = {}) {
  const {
    business: { business },
  } = useBusiness();
  const user = useUserStore((state) => state.user);
  params.country = user?.country.code;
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

export { useGreetingCards, useGreetingCardsDetail };
