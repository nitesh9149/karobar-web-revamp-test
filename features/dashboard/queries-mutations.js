import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getCashFlow, getDashboardOverview } from "./services";

export const dashboardKeys = {
  all: ["business", "dashboard"],
};

function useDashboardOverview() {
  return useQuery({
    queryKey: [...dashboardKeys.all, "overview"],
    queryFn: getDashboardOverview,
  });
}

function useCashFlow({ params }) {
  return useQuery({
    queryKey: [...dashboardKeys.all, "cashflow", params],
    queryFn: () => getCashFlow(params),
    placeholderData: keepPreviousData,
  });
}

export { useCashFlow, useDashboardOverview };
