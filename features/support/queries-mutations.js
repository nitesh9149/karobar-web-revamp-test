import mixpanel from "@/lib/mixpanel";
import {
  createTicket,
  getContactInfo,
  getFaqCategoryDetail,
  getFaqs,
  getFaqsCategories,
  getFeaturedTutorials,
  getTickets,
  getTicketsDetail,
  getTutorialCategories,
  getTutorials,
  requestCallback,
  sendFeedback,
} from "./services";
import { useUserStore } from "@/stores/user";
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useLanguage } from "@/hooks/use-language";

function useFaqs(params = {}) {
  const user = useUserStore((state) => state.user);
  const [language] = useLanguage();

  params.country = user?.country.code;
  params.platform = "web";
  params.language = language?.name;
  params.ordering = "order";
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: ["tutorials", params],
    queryFn: getFaqs(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 60,
  });
}

function useFaqsCategories(params = {}) {
  const user = useUserStore((state) => state.user);
  const [language] = useLanguage();

  params.country = user?.country.code;
  params.platform = "web";
  params.language = language?.name;
  params.ordering = "order";

  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: ["faq-categories", params],
    queryFn: getFaqsCategories(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    placeholderData: keepPreviousData,
    enabled: params.country ? true : false,
    staleTime: 1000 * 60 * 60,
  });
}

function useFaqCategoryDetail(idx, params) {
  const user = useUserStore((state) => state.user);
  const [language] = useLanguage();
  params.country = user?.country.code;
  params.language = language?.name;
  params.ordering = "order";
  return useQuery({
    queryKey: ["faq-categories-detail", idx, params],
    queryFn: getFaqCategoryDetail(idx, params),
  });
}

function useTickets(params) {
  return useQuery({
    queryKey: ["tickets", params],
    queryFn: getTickets(params),
    placeholderData: keepPreviousData,
  });
}

function useTicketsDetail(idx, opttions) {
  return useQuery({
    queryKey: ["tickets-detail", idx],
    queryFn: getTicketsDetail(idx),
    ...opttions,
  });
}

function useContactInfo(params = {}, options = {}) {
  const user = useUserStore((state) => state.user);
  // Callers without a logged-in user (e.g. the login page) pass the country.
  params.country = params.country ?? user?.country.code;
  return useQuery({
    queryKey: ["contact-info", params],
    queryFn: getContactInfo(params),
    staleTime: 1000 * 60 * 60,
    ...options,
  });
}

function useTutorials(params = {}) {
  const user = useUserStore((state) => state.user);
  const [language] = useLanguage();
  params.country = user?.country.code;
  params.platform = "web";
  params.language = language?.name;
  params.ordering = "order";
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: ["tutorials", params],
    queryFn: getTutorials(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 60,
  });
}

function useFeaturedTutorials(params = {}) {
  const user = useUserStore((state) => state.user);
  const [language] = useLanguage();
  params.country = user?.country.code;
  params.platform = "web";
  params.language = language?.name;
  params.ordering = "order";
  return useQuery({
    queryKey: ["tutorials-featured", params],
    queryFn: getFeaturedTutorials(params),
    staleTime: 1000 * 60 * 30,
  });
}

function useTutorialCategories(params = {}) {
  const user = useUserStore((state) => state.user);
  const [language] = useLanguage();
  params.country = user?.country.code;
  params.platform = "web";
  params.language = language?.name;
  params.page_size = 1000;
  params.ordering = "order";
  return useQuery({
    queryKey: ["tutorial-categories", params],
    queryFn: getTutorialCategories(params),
    staleTime: 1000 * 60 * 30,
  });
}

// mutations

function useCreateTicket({ onSuccess, onError }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createTicket,
    onSuccess(data) {
      onSuccess?.(data);
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
    },
    onError(errorResponse) {
      onError(errorResponse);
    },
  });
}

function useSendFeedback({ onSuccess, onError }) {
  return useMutation({
    mutationFn: sendFeedback,
    onSuccess(data) {
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError(errorResponse);
    },
  });
}

function useRequestCallback({ onSuccess, onError }) {
  return useMutation({
    mutationFn: requestCallback,
    onSuccess(data) {
      mixpanel.trackContactDetailsAction({ requestCallback: true });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError(errorResponse);
    },
  });
}

export {
  useFaqs,
  useFaqsCategories,
  useFaqCategoryDetail,
  useTickets,
  useCreateTicket,
  useSendFeedback,
  useRequestCallback,
  useContactInfo,
  useTutorials,
  useTutorialCategories,
  useFeaturedTutorials,
  useTicketsDetail,
};
