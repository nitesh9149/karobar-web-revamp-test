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

export {
  getReportsStockSummary,
  getStockDetailOverview,
  getReportsStockSummaryOverview,
  getReportsLowStock,
  getReportsStockDetail,
  getReportsStockRate,
  getReportsStockQuantity,
};
