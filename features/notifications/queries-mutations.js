import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  getNotifications,
  getNotificationsCount,
  getNotificationsMarkAsRead,
} from "./services";

function useInfiniteNotifications({ params } = {}) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: ["business", "notifications", "list", "infinite", params],
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    placeholderData: keepPreviousData,
    queryFn: getNotifications(params),
  });
}

function useNotificationsMarkAsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: getNotificationsMarkAsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["business", "notifications", "list", "count"],
      });
    },
  });
}

function useNotificationsCount({ params, ...options } = {}) {
  return useQuery({
    queryKey: ["business", "notifications", "list", "count", params],
    queryFn: getNotificationsCount(params),
    ...options,
  });
}

export {
  useInfiniteNotifications,
  useNotificationsMarkAsRead,
  useNotificationsCount,
};
