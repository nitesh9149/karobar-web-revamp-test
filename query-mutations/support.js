import { useBusiness } from "@/context/business";
import {
  getContactInfo,
  getFaqCategoryDetail,
  getFaqs,
  getFaqsCategories,
  getTickets,
  requestCallback,
  sendFeedback,
} from "@/services/support";
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

function useFaqs(params = {}) {
  params.country = "np";
  params.platform = "web";
  params.language = "english";
  params.ordering = "order";
  const {
    business: { business },
  } = useBusiness();
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: ["faqs", business.idx, params],
    queryFn: getFaqs(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    placeholderData: keepPreviousData,
  });
}
function useFaqsCategories(params = {}) {
  params.country = "np";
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
  params.country = "np";
  params.language = "english";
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
  params.country = "np";
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["contact-info", business.idx, params],
    queryFn: getContactInfo(params),
  });
}
// mutations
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
  useSendFeedback,
  useRequestCallback,
  useContactInfo,
};
