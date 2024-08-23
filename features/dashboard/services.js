import { authAxios } from "@/lib/axios";

async function getDashboardOverview() {
  const response = await authAxios.get("/reports/dashboard-overview/", {
    params: { calendar: "AD" },
  });
  return response.data;
}

async function getCashFlow(params) {
  const response = await authAxios.get("/reports/cash-flow/", { params });
  return response.data;
}

export { getDashboardOverview, getCashFlow };
