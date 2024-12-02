import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import {
  addReminder,
  deleteReminder,
  editReminder,
  getReminders,
} from "./services";
import mixpanel from "@/lib/mixpanel";

export const reminderKeys = {
  all: ["business", "reminder"],

  lists: () => [...reminderKeys.all, "list"],
  infiniteLists: (params) => [...reminderKeys.lists(), "infinite", params],

  list: (filters) => [...reminderKeys.lists(), { filters }],
  infiniteList: (filters) => [...reminderKeys.lists(), "infinite", filters],
};

function useInfiniteRemindersList(params) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: reminderKeys.infiniteLists(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    queryFn: ({ pageParam }) => getReminders({ page: pageParam, ...params }),
    placeholderData: keepPreviousData,
  });
}

function useCreateOrEditReminder({ editMode, onSuccess, onError }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: editMode ? editReminder : addReminder,
    onSuccess(data) {
      if (!editMode) {
        mixpanel.trackCreateReminder({
          type: data.type,
          frequency: data.frequency,
        });
      }

      queryClient.invalidateQueries({ queryKey: reminderKeys.lists() });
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
      queryClient.invalidateQueries({ queryKey: reminderKeys.lists() });
      onSuccess?.(data);
    },
  });
}

export { useInfiniteRemindersList, useCreateOrEditReminder, useDeleteReminder };
