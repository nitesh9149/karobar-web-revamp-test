import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { useBusiness } from "@/context/business";
import {
  addReminder,
  deleteReminder,
  editReminder,
  getReminders,
} from "./services";

function useInfiniteRemindersList(params) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: ["reminders", params],
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    queryFn: getReminders(params),
    placeholderData: keepPreviousData,
  });
}

function useCreateOrEditReminder({ editMode, onSuccess, onError }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: editMode ? editReminder : addReminder,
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

export { useInfiniteRemindersList, useCreateOrEditReminder, useDeleteReminder };
