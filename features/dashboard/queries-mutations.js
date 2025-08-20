import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";
import {
  getCashFlow,
  getDashboardOverview,
  getExpensesCategoryBreakdown,
  getIncomeCategoryBreakdown,
  getInsightsChartData,
  getItemsBreakdown,
  getPartiesBreakdown,
} from "./services";
import { useUserStore } from "@/stores/user";

export const dashboardKeys = {
  all: ["business", "dashboard"],
};

function useDashboardOverview() {
  const calendarType = useUserStore((state) => state.preferences.calendarType);
  const params = { calendarType };
  return useQuery({
    queryKey: [...dashboardKeys.all, "overview", params],
    queryFn: () => getDashboardOverview(params),
    placeholderData: keepPreviousData,
  });
}

function useCashFlow(params = {}) {
  const calendarType = useUserStore((state) => state.preferences.calendarType);
  const newParams = { ...params, calendarType };

  console.log({
    queryKey: [...dashboardKeys.all, "cashflow", newParams],
  });

  return useQuery({
    queryKey: [...dashboardKeys.all, "cashflow", newParams],
    queryFn: () => getCashFlow(newParams),
    placeholderData: keepPreviousData,
  });
}

function useInsightsChart(params = {}) {
  const calendarType = useUserStore((state) => state.preferences.calendarType);
  const newParams = { ...params, calendarType };
  return useQuery({
    queryKey: [...dashboardKeys.all, "insights", "chart", newParams],
    placeholderData: keepPreviousData,
    queryFn: () => getInsightsChartData(newParams),
  });
}

function useIncomeCategoriesBreakdown(params = {}) {
  const calendarType = useUserStore((state) => state.preferences.calendarType);
  const newParams = { type: "income", ...params, calendarType };

  return useQuery({
    queryKey: [
      ...dashboardKeys.all,
      "income",
      "category",
      "breakdown",
      newParams,
    ],
    placeholderData: keepPreviousData,
    queryFn: () => getIncomeCategoryBreakdown(newParams),
  });
}

function useInfiniteIncomeCategoriesBreakdown(params = {}) {
  const calendarType = useUserStore((state) => state.preferences.calendarType);
  const newParams = { type: "income", ...params, calendarType };

  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: [
      ...dashboardKeys.all,
      "income",
      "category",
      "breakdown",
      "infinite",
      newParams,
    ],
    getNextPageParam: (lastPage, allPages) =>
      lastPage.next ? allPages.length + 1 : undefined,
    placeholderData: keepPreviousData,
    queryFn: ({ pageParam }) =>
      getIncomeCategoryBreakdown({
        ...newParams,
        page_size: 8,
        paginate: "yes",
        page: pageParam,
      }),
  });
}

function useExpenseCategoriesBreakdown(params = {}) {
  const calendarType = useUserStore((state) => state.preferences.calendarType);
  const newParams = { type: "expense", ...params, calendarType };
  return useQuery({
    queryKey: [
      ...dashboardKeys.all,
      "expense",
      "category",
      "breakdown",
      newParams,
    ],
    placeholderData: keepPreviousData,
    queryFn: () => getExpensesCategoryBreakdown(newParams),
  });
}

function useInfiniteExpenseCategoriesBreakdown(params = {}) {
  const calendarType = useUserStore((state) => state.preferences.calendarType);
  const newParams = { type: "expense", ...params, calendarType };

  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: [
      ...dashboardKeys.all,
      "expense",
      "category",
      "breakdown",
      "infinite",
      newParams,
    ],
    getNextPageParam: (lastPage, allPages) =>
      lastPage.next ? allPages.length + 1 : undefined,
    placeholderData: keepPreviousData,

    queryFn: ({ pageParam }) =>
      getExpensesCategoryBreakdown({
        page_size: 8,
        page: pageParam,
        paginate: "yes",
        ...newParams,
      }),
  });
}

function usePartiesBreakdown(params = {}) {
  const calendarType = useUserStore((state) => state.preferences.calendarType);
  const newParams = { ...params, calendarType };
  return useQuery({
    queryKey: [...dashboardKeys.all, "party", "breakdown", newParams],
    placeholderData: keepPreviousData,
    queryFn: () => getPartiesBreakdown(newParams),
  });
}

function useInfinitePartiesBreakdown(params = {}) {
  const calendarType = useUserStore((state) => state.preferences.calendarType);
  const newParams = { ...params, calendarType };
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: [
      ...dashboardKeys.all,
      "party",
      "breakdown",
      "infinite",
      newParams,
    ],

    placeholderData: keepPreviousData,
    queryFn: ({ pageParam }) =>
      getPartiesBreakdown({
        ...newParams,
        paginate: "yes",
        page: pageParam,
        page_size: 8,
      }),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
  });
}

function useInfiniteItemsBreakdown(params = {}) {
  const calendarType = useUserStore((state) => state.preferences.calendarType);
  const newParams = { ...params, calendarType };
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: [
      ...dashboardKeys.all,
      "items",
      "breakdown",
      "infinite",
      newParams,
    ],
    placeholderData: keepPreviousData,
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },

    queryFn: ({ pageParam }) =>
      getItemsBreakdown({
        ...newParams,
        paginate: "yes",
        page_size: 8,
        page: pageParam,
      }),
  });
}

function useItemsBreakDown(params = {}) {
  const calendarType = useUserStore((state) => state.preferences.calendarType);
  const newParams = { ...params, calendarType };
  return useQuery({
    queryKey: [...dashboardKeys.all, "items", "breakdown", newParams],
    placeholderData: keepPreviousData,
    queryFn: () => getItemsBreakdown(newParams),
  });
}

export {
  useCashFlow,
  useDashboardOverview,
  useInfiniteIncomeCategoriesBreakdown,
  useIncomeCategoriesBreakdown,
  useExpenseCategoriesBreakdown,
  useInfiniteExpenseCategoriesBreakdown,
  useItemsBreakDown,
  usePartiesBreakdown,
  useInfiniteItemsBreakdown,
  useInfinitePartiesBreakdown,
  useInsightsChart,
};
