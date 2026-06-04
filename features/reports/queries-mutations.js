import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";
import {
  getAllPartyOverview,
  getBankStatementOverview,
  getCashStatementOverview,
  getDiscountOverview,
  getPartyStatementOverview,
  getReportsIncomeExpenseCategories,
  getReportsAllParty,
  getReportsBankStatment,
  getReportsCashStatment,
  getReportsDayBook,
  getReportsDiscount,
  getReportsLowStock,
  getReportsPartyStatement,
  getReportsStockQuantity,
  getReportsStockRate,
  getReportsStockSummary,
  getReportsStockSummaryOverview,
  getReportsVATSale,
  getStockDetailOverview,
  getVATSaleOverview,
  getReportsIncomeExpenseTransactions,
  getIncomeExpenseOverview,
  getIncomeExpenseCategoriesOverview,
  getReportsProfitAndLoss,
  getReportsStockDetail,
  getReportsPdfPartyStatement,
  getCombinedIncomeExpenseOverview,
  getReportsCombinedIncomeExpenseTransactions,
  getTotalStockValue,
  getReportsStaff,
  getReportsStaffTransactionOverview,
} from "./services";

export const reportKeys = {
  all: ["business", "reports"],
};

export const transactionRelatedKeys = {
  all: [...reportKeys.all, "transaction"],
  dayBookInfiniteList: (params) => [
    ...transactionRelatedKeys.all,
    "day-book",
    { ...params },
  ],
  incomeExpenseInfiniteList: (params) => [
    ...transactionRelatedKeys.all,
    "income-expense",
    { ...params },
  ],
  incomeExpenseCategoryInfiniteList: (params) => [
    ...transactionRelatedKeys.all,
    "income-expense-category",
    { ...params },
  ],
  incomeExpenseOverview: (params) => [
    ...transactionRelatedKeys.all,
    "income-expense",
    "overview",
    { ...params },
  ],
  incomeExpenseCategoryOverview: (params) => [
    ...transactionRelatedKeys.all,
    "income-expense-category",
    "overview",
    { ...params },
  ],
  combinedIncomeExpenseOverview: (params) => [
    ...transactionRelatedKeys.all,
    "combined-income-expense",
    "overview",
    { ...params },
  ],
  combinedIncomeExpenseInfiniteList: (params) => [
    ...transactionRelatedKeys.all,
    "combined-income-expense",
    { ...params },
  ],
};

export const partyReportsKeys = {
  all: [...reportKeys.all, "party-report"],
  allPartyInfiniteList: (params) => [
    ...partyReportsKeys.all,
    "all-party",
    { ...params },
  ],
  partyStatementInfiniteList: (params) => [
    ...partyReportsKeys.all,
    "statement",
    { ...params },
  ],
  partyStatementOverview: (params) => [
    ...partyReportsKeys.all,
    "overview",
    "statement",
    { ...params },
  ],
  allPartyOverview: (params) => [
    ...partyReportsKeys.all,
    "overview",
    "all-party",
    { ...params },
  ],
};

export const cashRelatedReportKeys = {
  all: [...reportKeys.all, "cash"],
  vatSaleInfiniteList: (params) => [
    ...cashRelatedReportKeys.all,
    "vat-sale",
    { ...params },
  ],
  cashStatementInfiniteList: (params) => [
    ...cashRelatedReportKeys.all,
    "cash-statement",
    { ...params },
  ],
  bankStatementInfiniteList: (params) => [
    ...cashRelatedReportKeys.all,
    "bank-statement",
    { ...params },
  ],
  discountInfiniteList: (params) => [
    ...cashRelatedReportKeys.all,
    "discount",
    { ...params },
  ],
  vatSaleOverview: (params) => [
    ...cashRelatedReportKeys.all,
    "vat-sale",
    "overview",
    { ...params },
  ],
  cashStatementOverview: (params) => [
    ...cashRelatedReportKeys.all,
    "cash-statement",
    "overview",
    { ...params },
  ],
  bankStatementOverview: (params) => [
    ...cashRelatedReportKeys.all,
    "bank-statement",
    "overview",
    { ...params },
  ],
  discountOverview: (params) => [
    ...cashRelatedReportKeys.all,
    "discount",
    "overview",
    { ...params },
  ],
};

export const staffReportsKeys = {
  all: [...reportKeys.all, "staff-report"],
  staffReportInfiniteList: (params) => [
    ...staffReportsKeys.all,
    "list",
    { ...params },
  ],
  staffReportTransactionOverview: (params) => [
    ...staffReportsKeys.all,
    "transaction-overview",
    { ...params },
  ],
};

export const stockReportsKeys = {
  all: [...reportKeys.all, "stock"],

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
  stockQuantityInfiniteList: (params) => [
    ...stockReportsKeys.all,
    "stock-quantity",
    { ...params },
  ],
  stockDetailInfiniteList: (params) => [
    ...stockReportsKeys.all,
    "stock-detail",
    { ...params },
  ],
  stockRateInfiniteList: (params) => [
    ...stockReportsKeys.all,
    "stock-rate",
    { ...params },
  ],
  stockValue: (params) => [
    ...stockReportsKeys.all,
    "stock-value",
    { ...params },
  ],
};

function useReportsIncomeExpenseList(params, options) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: transactionRelatedKeys.incomeExpenseInfiniteList(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    queryFn: getReportsIncomeExpenseTransactions(params),
    ...options,
  });
}

function useReportsIncomeExpenseCategories(params, options) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: transactionRelatedKeys.incomeExpenseCategoryInfiniteList(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    queryFn: getReportsIncomeExpenseCategories(params),
    ...options,
  });
}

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
function useReportsStockDetail(params, options) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: stockReportsKeys.stockDetailInfiniteList(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next
        ? {
            page: allPages.length + 1,
            previous_total: lastPage?.previous_total,
          }
        : undefined;
    },
    queryFn: getReportsStockDetail(params),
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
    queryKey: cashRelatedReportKeys.vatSaleInfiniteList(params),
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
    queryKey: cashRelatedReportKeys.cashStatementInfiniteList(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next
        ? {
            page: allPages.length + 1,
            previous_total: lastPage?.previous_total,
          }
        : undefined;
    },
    queryFn: getReportsCashStatment(params),
    ...options,
  });
}
function useReportsBankStatement(params, options) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: cashRelatedReportKeys.bankStatementInfiniteList(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next
        ? {
            page: allPages.length + 1,
            previous_total: lastPage?.previous_total,
          }
        : undefined;
    },
    queryFn: getReportsBankStatment(params),
    ...options,
  });
}
function useReportsDiscount(params, options) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: cashRelatedReportKeys.discountInfiniteList(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    queryFn: getReportsDiscount(params),
    ...options,
  });
}
function useReportsDayBook(params, options) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: transactionRelatedKeys.dayBookInfiniteList(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    queryFn: getReportsDayBook(params),
    ...options,
  });
}
function useReportsPartyStatements(params, options) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: partyReportsKeys.partyStatementInfiniteList(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next
        ? {
            page: allPages.length + 1,
            previous_total: lastPage?.previous_total,
          }
        : undefined;
    },
    queryFn: getReportsPdfPartyStatement(params),
    ...options,
  });
}
function useReportsAllParty(params, options) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: partyReportsKeys.allPartyInfiniteList(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    queryFn: getReportsAllParty(params),
    ...options,
  });
}
function useReportsProfitAndLoss(params, options) {
  return useQuery({
    queryKey: [reportKeys.all, params],
    queryFn: getReportsProfitAndLoss(params),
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
    queryKey: partyReportsKeys.partyStatementOverview(params),
    queryFn: getPartyStatementOverview(params),
    placeholderData: keepPreviousData,
    ...options,
  });
}
function useReportsAllPartyOverview(params, options) {
  return useQuery({
    initialPageParam: 1,
    queryKey: partyReportsKeys.allPartyOverview(params),
    queryFn: getAllPartyOverview(params),
    placeholderData: keepPreviousData,
    ...options,
  });
}
function useReportsVATSaleOverview(params, options) {
  return useQuery({
    initialPageParam: 1,
    queryKey: cashRelatedReportKeys.vatSaleOverview(params),
    queryFn: getVATSaleOverview(params),
    placeholderData: keepPreviousData,
    ...options,
  });
}
function useReportsCashStatementOverview(params, options) {
  return useQuery({
    initialPageParam: 1,
    queryKey: cashRelatedReportKeys.cashStatementOverview(params),
    queryFn: getCashStatementOverview(params),
    placeholderData: keepPreviousData,
    ...options,
  });
}
function useReportsBankStatementOverview(params, options) {
  return useQuery({
    initialPageParam: 1,
    queryKey: cashRelatedReportKeys.bankStatementOverview(params),
    queryFn: getBankStatementOverview(params),
    placeholderData: keepPreviousData,
    ...options,
  });
}
function useReportsDiscountOverview(params, options) {
  return useQuery({
    initialPageParam: 1,
    queryKey: cashRelatedReportKeys.discountOverview(params),
    queryFn: getDiscountOverview(params),
    placeholderData: keepPreviousData,
    ...options,
  });
}
function useReportsIncomeExpenseOverview(params, options) {
  return useQuery({
    initialPageParam: 1,
    queryKey: transactionRelatedKeys.incomeExpenseOverview(params),
    queryFn: getIncomeExpenseOverview(params),
    placeholderData: keepPreviousData,
    ...options,
  });
}
function useReportsIncomeExpenseCategoriesOverview(params, options) {
  return useQuery({
    initialPageParam: 1,
    queryKey: transactionRelatedKeys.incomeExpenseCategoryOverview(params),
    queryFn: getIncomeExpenseCategoriesOverview(params),
    placeholderData: keepPreviousData,
    ...options,
  });
}

function useReportsCombinedIncomeExpenseOverview(params, options) {
  return useQuery({
    initialPageParam: 1,
    queryKey: transactionRelatedKeys.combinedIncomeExpenseOverview(params),
    queryFn: getCombinedIncomeExpenseOverview(params),
    placeholderData: keepPreviousData,
    ...options,
  });
}

function useReportsCombinedIncomeExpenseList(params, options) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: transactionRelatedKeys.combinedIncomeExpenseInfiniteList(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    queryFn: getReportsCombinedIncomeExpenseTransactions(params),
    ...options,
  });
}

function useReportsStaff(params, options) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: staffReportsKeys.staffReportInfiniteList(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    queryFn: getReportsStaff(params),
    ...options,
  });
}

function useReportsStaffTransactionOverview(params, options) {
  return useQuery({
    queryKey: staffReportsKeys.staffReportTransactionOverview(params),
    queryFn: getReportsStaffTransactionOverview(params),
    ...options,
  });
}

function useTotalStockValue(params, options) {
  return useQuery({
    queryKey: stockReportsKeys.stockValue(params),
    queryFn: getTotalStockValue(params),
    placeholderData: keepPreviousData,
    ...options,
  });
}

export {
  useReportsIncomeExpenseList,
  useReportsIncomeExpenseCategories,
  useReportsStockSummary,
  useReportsStockDetailOverview,
  useReportsStockSummaryOverview,
  useReportsLowStock,
  useReportsStockQuantity,
  useReportsStockRate,
  useReportsVATSale,
  useReportsCashStatement,
  useReportsBankStatement,
  useReportsDiscount,
  useReportsDayBook,
  useReportsPartyStatements,
  useReportsAllParty,
  useReportsProfitAndLoss,
  useReportsPartyStatementOverview,
  useReportsAllPartyOverview,
  useReportsVATSaleOverview,
  useReportsCashStatementOverview,
  useReportsBankStatementOverview,
  useReportsDiscountOverview,
  useReportsIncomeExpenseOverview,
  useReportsIncomeExpenseCategoriesOverview,
  useReportsStockDetail,
  useReportsCombinedIncomeExpenseOverview,
  useReportsCombinedIncomeExpenseList,
  useTotalStockValue,
  useReportsStaff,
  useReportsStaffTransactionOverview,
};
