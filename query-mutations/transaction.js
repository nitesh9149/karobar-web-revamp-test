import { useBusiness } from "@/context/business";
import { getTransactions } from "@/services/transaction";
import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";

// queries
function usePaginatedTransactions({ params, ...options }) {
  const {
    business: { business },
  } = useBusiness();
  return useInfiniteQuery({
    queryKey: ["transactions", "list", business.idx, params],
    queryFn: (ctx) => getTransactions({ ...params, page: ctx.pageParam }),
    getNextPageParam: (lastPage, allPages) =>
      lastPage.next ? allPages.length + 1 : undefined,
    placeholderData: keepPreviousData,
    ...options,
  });
}

export { usePaginatedTransactions };
