import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getCashFlow, getDashboardOverview } from "./services";

function useDashboardOverview() {
  return useQuery({
    queryKey: ["business", "dashboard", "overview"],
    queryFn: getDashboardOverview,
  });
}

function useCashFlow({ params }) {
  return useQuery({
    queryKey: ["business", "dashboard", "cashflow", params],
    queryFn: () => getCashFlow(params),
    placeholderData: keepPreviousData,
  });
}

export { useCashFlow, useDashboardOverview };
