import { authAxios } from "@/lib/axios";
import {
  dummyStaffInventoryReport,
  dummyStaffPartiesReport,
  dummyStaffTransactionsReport,
} from "@/components/reports/staff-report/dummy-staff-data";

function getReportsIncomeExpenseTransactions(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/reports/income-expense/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}
function getReportsIncomeExpenseCategories(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get(
      "/reports/income-expense-categories/",
      {
        params: { page: pageParam, ...params },
      },
    );
    return response.data;
  };
}
function getReportsStockSummary(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/reports/stock-summary/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}

function getReportsStockSummaryOverview(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/reports/stock-summary-overview/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}

function getStockDetailOverview(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/reports/stock-detail/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}

function getReportsLowStock(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/reports/low-stock/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}

function getReportsStockDetail(params) {
  return async (props) => {
    const response = await authAxios.get("/reports/stock-detail-list/", {
      params: {
        page: props?.pageParam?.page,
        previous_total: props?.pageParam?.previous_total,
        ...params,
      },
    });
    return response.data;
  };
}

function getReportsStockRate(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/reports/stock-rate/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}

function getReportsStockQuantity(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/reports/stock-quantity/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}
function getReportsDayBook(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/reports/day-book-list/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}
function getReportsPartyStatement(params) {
  return async (props) => {
    const response = await authAxios.get("/reports/party-statement-list/", {
      params: {
        page: props?.pageParam?.page,
        previous_total: props?.pageParam?.previous_total,
        ...params,
      },
    });
    return response.data;
  };
}
function getReportsPdfPartyStatement(params) {
  return async (props) => {
    const response = await authAxios.get("/reports/party-statement-pdf-list/", {
      params: {
        page: props?.pageParam?.page,
        previous_total: props?.pageParam?.previous_total,
        ...params,
      },
    });
    return response.data;
  };
}
function getReportsAllParty(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/reports/all-party-report/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}
function getPartyStatementOverview(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/reports/party-statement/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}
function getReportsVATSale({ type, ...params }) {
  return async ({ pageParam }) => {
    const response = await authAxios.get(`/reports/vat-${type}/`, {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}
function getReportsCashStatment(params) {
  return async (props) => {
    const response = await authAxios.get("/reports/cash-statement/", {
      params: {
        page: props?.pageParam?.page,
        previous_total: props?.pageParam?.previous_total,
        ...params,
      },
    });
    return response.data;
  };
}

function getReportsBankStatment(params) {
  return async (props) => {
    const response = await authAxios.get("/reports/bank-statement/", {
      params: {
        page: props?.pageParam?.page,
        previous_total: props?.pageParam?.previous_total,
        ...params,
      },
    });
    return response.data;
  };
}
function getReportsDiscount(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/reports/discount-report/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}
function getReportsProfitAndLoss(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/reports/wacc-profit-loss-report/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}
function getAllPartyOverview(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get(
      "/reports/all-party-report-overview/",
      {
        params: { page: pageParam, ...params },
      },
    );
    return response.data;
  };
}
function getVATSaleOverview({ type, ...params }) {
  return async ({ pageParam }) => {
    const response = await authAxios.get(`/reports/vat-${type}-overview/`, {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}
function getCashStatementOverview(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/reports/cash-statement-overview/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}
function getBankStatementOverview(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/reports/bank-statement-overview/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}
function getDiscountOverview(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/reports/discount-report-overview/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}
function getIncomeExpenseOverview(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/reports/income-expense-overview/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}
function getIncomeExpenseCategoriesOverview(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get(
      "/reports/income-expense-category-overview/",
      {
        params: { page: pageParam, ...params },
      },
    );
    return response.data;
  };
}

function getCombinedIncomeExpenseOverview(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get(
      "/reports/combined-income-expense-overview/",
      {
        params: { page: pageParam, ...params },
      },
    );
    return response.data;
  };
}

function getReportsCombinedIncomeExpenseTransactions(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/reports/combined-income-expense/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}

// Dummy staff report service — returns shape matching infinite query
// consumers ({ results, count, next, previous }). Switches dataset by
// `selected_type`.
function getReportsStaff(params) {
  return async () => {
    const type = params?.selected_type;
    let results;
    if (type === "parties") {
      results = dummyStaffPartiesReport;
    } else if (type === "inventory-items") {
      results = dummyStaffInventoryReport;
    } else {
      results = dummyStaffTransactionsReport;
    }
    return {
      results,
      count: results.length,
      next: null,
      previous: null,
    };
  };
}

function getTotalStockValue(params) {
  return async () => {
    const response = await authAxios.get("/reports/total-stock-value/", {
      params,
    });
    return response.data;
  };
}

export {
  getReportsIncomeExpenseTransactions,
  getReportsIncomeExpenseCategories,
  getReportsStockSummary,
  getStockDetailOverview,
  getReportsStockSummaryOverview,
  getReportsLowStock,
  getReportsStockDetail,
  getReportsStockRate,
  getReportsStockQuantity,
  getReportsVATSale,
  getReportsCashStatment,
  getReportsBankStatment,
  getReportsDiscount,
  getReportsDayBook,
  getReportsPartyStatement,
  getReportsPdfPartyStatement,
  getReportsAllParty,
  getReportsProfitAndLoss,
  getPartyStatementOverview,
  getAllPartyOverview,
  getVATSaleOverview,
  getCashStatementOverview,
  getBankStatementOverview,
  getDiscountOverview,
  getIncomeExpenseOverview,
  getIncomeExpenseCategoriesOverview,
  getCombinedIncomeExpenseOverview,
  getReportsCombinedIncomeExpenseTransactions,
  getTotalStockValue,
  getReportsStaff,
};
