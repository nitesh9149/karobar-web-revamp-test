import { useBusiness } from "@/context/business";
import {
  createTicket,
  getContactInfo,
  getFaqCategoryDetail,
  getFaqs,
  getFaqsCategories,
  getFeaturedTutorials,
  getTickets,
  getTutorialCategories,
  getTutorials,
  requestCallback,
  sendFeedback,
} from "@/services/support";
import { useUserStore } from "@/stores/user";
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

function useFaqs(params = {}) {
  const user = useUserStore((state) => state.user);
  params.country = user?.country.code;
  params.platform = "web";
  params.language = "english";
  params.ordering = "order";
  const {
    business: { business },
  } = useBusiness();
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: ["tutorials", business.idx, params],
    queryFn: getFaqs(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    placeholderData: keepPreviousData,
  });
}

function useFaqsCategories(params = {}) {
  const user = useUserStore((state) => state.user);
  params.country = user?.country.code;
  params.platform = "web";
  params.language = "english";
  params.ordering = "order";
  const {
    business: { business },
  } = useBusiness();
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: ["faq-categories", business.idx, params],
    queryFn: getFaqsCategories(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    placeholderData: keepPreviousData,
  });
}

function useFaqCategoryDetail(idx, params) {
  const user = useUserStore((state) => state.user);
  params.country = user?.country.code;
  params.language = "english";
  params.ordering = "order";
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["faq-categories-detail", business.idx, idx, params],
    queryFn: getFaqCategoryDetail(idx, params),
  });
}

function useTickets(params) {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["tickets", business.idx, params],
    queryFn: getTickets(params),
    placeholderData: keepPreviousData,
  });
}

function useContactInfo(params = {}) {
  const user = useUserStore((state) => state.user);
  params.country = user?.country.code;
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["contact-info", business.idx, params],
    queryFn: getContactInfo(params),
  });
}

function useTutorials(params = {}) {
  const user = useUserStore((state) => state.user);
  params.country = user?.country.code;
  params.platform = "web";
  params.language = "english";
  params.ordering = "order";
  const {
    business: { business },
  } = useBusiness();
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: ["tutorials", business.idx, params],
    queryFn: getTutorials(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    placeholderData: keepPreviousData,
  });
}

function useFeaturedTutorials(params = {}) {
  const user = useUserStore((state) => state.user);
  params.country = user?.country.code;
  params.platform = "web";
  params.language = "english";
  params.ordering = "order";
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["tutorials-featured", business.idx, params],
    queryFn: getFeaturedTutorials(params),
  });
}

function useTutorialCategories(params = {}) {
  const user = useUserStore((state) => state.user);
  params.country = user?.country.code;
  params.platform = "web";
  params.language = "english";
  params.page_size = 1000;
  params.ordering = "order";
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["tutorial-categories", business.idx, params],
    queryFn: getTutorialCategories(params),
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
};
