import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import { getReportsStockSummary } from "./services";

export const stockReportsKeys = {
  all: ["reports", "stock"],

  stockSummaryInfiniteList: (params) => [
    ...stockReportsKeys.all,
    "summary",
    { ...params },
  ],
  stockSummaryOverview: (params) => [
    ...stockReportsKeys.all,
    "overview",
    "summary",
  ],
  lowStockInfiniteList: (params) => [
    ...stockReportsKeys.all,
    "low-stock",
    { ...params },
  ],
  stockRateInfiniteList: (params) => [...stockReportsKeys.all, "stock-rate"],
  stockDetailInfiniteList: (params) => [
    ...stockReportsKeys.all,
    "stock-detail",
  ],
  stockQuantityInfiniteList: (params) => [
    ...stockReportsKeys.all,
    "stock-quantity",
  ],
};

function useReportsStockSummary(params, options) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: stockReportsKeys.stockSummaryInfiniteList(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    queryFn: getReportsStockSummary(params),
    ...options,
  });
}

export { useReportsStockSummary };
