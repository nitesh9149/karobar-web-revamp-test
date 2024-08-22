import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";
import {
  getAllPartyOverview,
  getBankStatementOverview,
  getCashStatementOverview,
  getPartyStatementOverview,
  getReportsBankStatment,
  getReportsCashStatment,
  getReportsLowStock,
  getReportsStockQuantity,
  getReportsStockRate,
  getReportsStockSummary,
  getReportsStockSummaryOverview,
  getReportsVATSale,
  getStockDetailOverview,
  getVATSaleOverview,
} from "./services";

export const businessReportsKeys = {
  all: ["reports", "business"],
  vatSaleInfiniteList: (params) => [
    ...businessReportsKeys.all,
    "vat-sale",
    { ...params },
  ],
  cashStatementInfiniteList: (params) => [
    ...businessReportsKeys.all,
    "cash-statement",
    { ...params },
  ],
  bankStatementInfiniteList: (params) => [
    ...businessReportsKeys.all,
    "bank-statement",
    { ...params },
  ],
  vatSaleOverview: (params) => [
    ...businessReportsKeys.all,
    "vat-sale",
    "overview",
    { ...params },
  ],
  cashStatementOverview: (params) => [
    ...businessReportsKeys.all,
    "cash-statement",
    "overview",
    { ...params },
  ],
  bankStatementOverview: (params) => [
    ...businessReportsKeys.all,
    "bank-statement",
    "overview",
    { ...params },
  ],
};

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
  partyStatementOverview: (params) => [
    ...stockReportsKeys.all,
    "overview",
    "party",
    "statement",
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

function useReportsVATSale(params, options) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: businessReportsKeys.vatSaleInfiniteList(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    queryFn: getReportsVATSale(params),
    ...options,
  });
}
function useReportsCashStatement(params, options) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: businessReportsKeys.cashStatementInfiniteList(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    queryFn: getReportsCashStatment(params),
    ...options,
  });
}
function useReportsBankStatement(params, options) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: businessReportsKeys.bankStatementInfiniteList(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    queryFn: getReportsBankStatment(params),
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
function useReportsPartyStatementOverview(params, options) {
  return useQuery({
    initialPageParam: 1,
    queryKey: stockReportsKeys.partyStatementOverview(params),
    queryFn: getPartyStatementOverview(params),
    placeholderData: keepPreviousData,
    ...options,
  });
}
function useReportsAllPartyOverview(params, options) {
  return useQuery({
    initialPageParam: 1,
    queryKey: stockReportsKeys.partyStatementOverview(params),
    queryFn: getAllPartyOverview(params),
    placeholderData: keepPreviousData,
    ...options,
  });
}
function useReportsVATSaleOverview(params, options) {
  return useQuery({
    initialPageParam: 1,
    queryKey: businessReportsKeys.vatSaleOverview(params),
    queryFn: getVATSaleOverview(params),
    placeholderData: keepPreviousData,
    ...options,
  });
}
function useReportsCashStatementOverview(params, options) {
  return useQuery({
    initialPageParam: 1,
    queryKey: businessReportsKeys.cashStatementOverview(params),
    queryFn: getCashStatementOverview(params),
    placeholderData: keepPreviousData,
    ...options,
  });
}
function useReportsBankStatementOverview(params, options) {
  return useQuery({
    initialPageParam: 1,
    queryKey: businessReportsKeys.bankStatementOverview(params),
    queryFn: getBankStatementOverview(params),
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
  useReportsVATSale,
  useReportsCashStatement,
  useReportsBankStatement,
  useReportsPartyStatementOverview,
  useReportsAllPartyOverview,
  useReportsVATSaleOverview,
  useReportsCashStatementOverview,
  useReportsBankStatementOverview,
};
