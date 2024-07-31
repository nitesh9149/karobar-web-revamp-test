import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useBusiness } from "@/context/business";
import {
  addReminder,
  deleteReminder,
  editReminder,
  getGreetingCards,
  getGreetingCardsDetail,
  getReminders,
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

function useReminders(params) {
  const {
    business: { business },
  } = useBusiness();
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: ["reminders", business.idx, params],
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    queryFn: getReminders(params),
    placeholderData: keepPreviousData,
  });
}

function useCreateOrEditReminder({ mode = "Add", onSuccess, onError }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: mode === "Edit" ? editReminder : addReminder,
    onSuccess(data) {
      queryClient.invalidateQueries({ queryKey: ["reminders"] });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError(errorResponse);
    },
  });
}

function useDeleteReminder({ onSuccess }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteReminder,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["reminders"] });
      onSuccess?.(data);
    },
  });
}

export {
  useGreetingCards,
  useGreetingCardsDetail,
  useReminders,
  useCreateOrEditReminder,
  useDeleteReminder,
};
