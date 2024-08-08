import { authAxios } from "@/lib/axios";

async function getDashboardOverview() {
  const response = await authAxios.get("/reports/dashboard-overview/");
  return response.data;
}

export { getDashboardOverview };
