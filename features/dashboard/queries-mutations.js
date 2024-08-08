import { useQuery } from "@tanstack/react-query";
import { getDashboardOverview } from "./services";

function useDashboardOverview() {
  return useQuery({
    queryKey: ["business", "dashboard", "overview"],
    queryFn: getDashboardOverview,
  });
}

export { useDashboardOverview };
