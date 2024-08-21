import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";
import {
  getReportsLowStock,
  getReportsStockQuantity,
  getReportsStockRate,
  getReportsStockSummary,
  getReportsStockSummaryOverview,
  getStockDetailOverview,
} from "./services";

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
    { ...params },
  ],
  stockDetailOverview: (params) => [
    ...stockReportsKeys.all,
    "overview",
    "item-detail",
    { ...params },
  ],
  lowStockInfiniteList: (params) => [
    ...stockReportsKeys.all,
    "low-stock",
    { ...params },
  ],
  stockRateInfiniteList: (params) => [
    ...stockReportsKeys.all,
    "stock-rate",
    { ...params },
  ],
  stockDetailInfiniteList: (params) => [
    ...stockReportsKeys.all,
    "stock-detail",
    { ...params },
  ],
  stockQuantityInfiniteList: (params) => [
    ...stockReportsKeys.all,
    "stock-quantity",
    { ...params },
  ],
  stockRateInfiniteList: (params) => [
    ...stockReportsKeys.all,
    "stock-rate",
    { ...params },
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

function useReportsLowStock(params, options) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: stockReportsKeys.lowStockInfiniteList(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    queryFn: getReportsLowStock(params),
    ...options,
  });
}

function useReportsStockQuantity(params, options) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: stockReportsKeys.stockQuantityInfiniteList(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    queryFn: getReportsStockQuantity(params),
    ...options,
  });
}

function useReportsStockRate(params, options) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: stockReportsKeys.stockRateInfiniteList(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    queryFn: getReportsStockRate(params),
    ...options,
  });
}

function useReportsStockSummaryOverview(params, options) {
  return useQuery({
    initialPageParam: 1,
    queryKey: stockReportsKeys.stockSummaryOverview(params),
    queryFn: getReportsStockSummaryOverview(params),
    placeholderData: keepPreviousData,
    ...options,
  });
}
function useReportsStockDetailOverview(params, options) {
  return useQuery({
    initialPageParam: 1,
    queryKey: stockReportsKeys.stockDetailOverview(params),
    queryFn: getStockDetailOverview(params),
    placeholderData: keepPreviousData,
    ...options,
  });
}

export {
  useReportsStockSummary,
  useReportsStockDetailOverview,
  useReportsStockSummaryOverview,
  useReportsLowStock,
  useReportsStockQuantity,
  useReportsStockRate,
};
