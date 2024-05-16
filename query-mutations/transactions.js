import { useBusiness } from "@/context/business";
import {
  getSerialNumbers,
  getTransactionDetail,
  getTransactionList,
} from "@/services/transactions";
import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";

// queries
function useTransactions(params) {
  const {
    business: { business },
  } = useBusiness();
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: ["transactions", "list", business.idx, params],
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    queryFn: getTransactionList(params),
    placeholderData: keepPreviousData,
  });
}

function useTransactionDetail(id) {
  return useQuery({
    queryKey: ["transactions", "detail", id],
    staleTime: Infinity,
    enabled: id ? true : false,
    queryFn: getTransactionDetail(id),
  });
}

function useSerialNumbers() {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["serial", "numbers", business.idx],
    staleTime: Infinity,
    queryFn: getSerialNumbers,
  });
}

export { useTransactions, useTransactionDetail, useSerialNumbers };
