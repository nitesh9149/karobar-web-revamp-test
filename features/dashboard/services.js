import { calendarTypes } from "@/config/region";
import { authAxios } from "@/lib/axios";

const sleep = (delay) => new Promise((resolve) => setTimeout(resolve, delay));

async function getDashboardOverview({ calendarType }) {
  await sleep(2000);
  const response = await authAxios.get("/reports/dashboard-overview/", {
    params: { calendar: calendarType },
  });
  return response.data;
}

async function getInsightsChartData({ calendarType, ...params }) {
  let url = "/reports/ad-chart/";

  if (calendarType === calendarTypes.bs) {
    url = "/reports/bs-chart/";
  }

  const response = await authAxios.get(url, { params });
  return response.data;
}

async function getCashFlow({ calendarType, ...params }) {
  let url = "/reports/ad-cash-flow-chart/";

  if (calendarType === calendarTypes.bs) {
    url = "/reports/bs-cash-flow-chart/";
  }

  const response = await authAxios.get(url, { params });
  return response.data;
}

async function getIncomeCategoryBreakdown({ calendarType, ...params }) {
  let url = "/reports/ad-income-breakdown/";

  if (calendarType === calendarTypes.bs) {
    url = "/reports/bs-income-breakdown/";
  }

  const response = await authAxios.get(url, { params });
  return response.data;
}

async function getExpensesCategoryBreakdown({ calendarType, ...params }) {
  let url = "/reports/ad-expenses-breakdown/";

  if (calendarType === calendarTypes.bs) {
    url = "/reports/bs-expenses-breakdown/";
  }

  const response = await authAxios.get(url, { params });
  return response.data;
}

async function getPartiesBreakdown({ calendarType, ...params }) {
  let url = "/reports/ad-parties-breakdown/";

  if (calendarType === calendarTypes.bs) {
    url = "/reports/bs-parties-breakdown/";
  }

  const response = await authAxios.get(url, { params });
  return response.data;
}

async function getItemsBreakdown({ calendarType, ...params }) {
  let url = "/reports/ad-items-breakdown/";

  if (calendarType === calendarTypes.bs) {
    url = "/reports/bs-items-breakdown/";
  }

  const response = await authAxios.get(url, { params });
  return response.data;
}

export {
  getDashboardOverview,
  getCashFlow,
  getIncomeCategoryBreakdown,
  getExpensesCategoryBreakdown,
  getPartiesBreakdown,
  getItemsBreakdown,
  getInsightsChartData,
};
