import { useUserStore } from "@/stores/user";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getGreetingCards, getGreetingCardsDetail } from "./services";

function useGreetingCards({ params } = {}) {
  const user = useUserStore((state) => state.user);

  params.country = user?.country.code;
  return useQuery({
    queryKey: ["greeting-card-categories", params],
    queryFn: getGreetingCards(params),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 60,
  });
}

function useGreetingCardsDetail(slug) {
  return useQuery({
    queryKey: ["greeting-cards-detail", slug],
    queryFn: getGreetingCardsDetail(slug),
  });
}

export { useGreetingCards, useGreetingCardsDetail };
