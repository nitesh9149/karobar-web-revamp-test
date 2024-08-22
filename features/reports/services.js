import { authAxios } from "@/lib/axios";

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
  return async ({ pageParam }) => {
    const response = await authAxios.get("/reports/stock-detail/", {
      params: { page: pageParam, ...params },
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
function getPartyStatementOverview(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/reports/party-statement/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}
function getReportsVATSale(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/reports/vat-sale/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}
function getReportsCashStatment(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/reports/cash-statement/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}
function getReportsBankStatment(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/reports/bank-statement/", {
      params: { page: pageParam, ...params },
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
function getAllPartyOverview(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/reports/parties-breakdown/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}
function getVATSaleOverview(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/reports/vat-sale-overview/", {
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

export {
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
  getPartyStatementOverview,
  getAllPartyOverview,
  getVATSaleOverview,
  getCashStatementOverview,
  getBankStatementOverview,
  getDiscountOverview,
};
