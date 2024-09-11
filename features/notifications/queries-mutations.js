import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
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
  return useQuery({
    queryKey: ["business", "notifications", "list", "mark-read"],
    queryFn: getNotificationsMarkAsRead(),
    onSuccess: (data) => {
      // queryClient.invalidateQueries({
      //   queryKey: incomeExpenseKeys.categoryLists(),
      // });
      console.log("success", data);
    },
  });
}

function useNotificationsCount() {
  return useQuery({
    queryKey: ["business", "notifications", "list", "count"],
    queryFn: getNotificationsCount(),
  });
}

export {
  useInfiniteNotifications,
  useNotificationsMarkAsRead,
  useNotificationsCount,
};
