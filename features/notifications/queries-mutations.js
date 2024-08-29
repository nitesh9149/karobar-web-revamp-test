import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import { getNotifications } from "./services";

function useInfiniteNotifications({ params } = {}) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: ["notifications", "list", "infinite", params],
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    placeholderData: keepPreviousData,
    queryFn: getNotifications(params),
  });
}
export { useInfiniteNotifications };
