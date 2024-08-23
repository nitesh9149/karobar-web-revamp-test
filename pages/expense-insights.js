import React, { useState } from "react";
import { InsightsAnalytics } from "@/features/dashboard/components/insights-analytics";
import {
  DURATION_TITLE_MAPPING,
  INSIGHT_DURATIONS,
  InsightsPageActions,
} from "@/features/dashboard/components/insights-page-actions";
import { Page, PageHeader } from "@/components/ui/page";
import { HeadingMd } from "@/components/ui/typography";
import {
  DashboardCard,
  DashboardContent,
  DashboardHeader,
} from "@/features/dashboard/components/dashboard-card";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { AccountsBreakDownCard } from "@/features/dashboard/components/accounts-breakdown-card";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { authAxios } from "@/lib/axios";
import {
  InsightItem,
  InsightItemSkeleton,
  InsightList,
} from "@/features/dashboard/components/insight-item";

export default function ExpenseInsightsPage() {
  const [duration, setDuration] = useState(INSIGHT_DURATIONS.daily);
  return (
    <Page>
      <PageHeader back title="Expense Insights">
        <InsightsPageActions
          value={duration}
          activeIntent="secondary"
          onValueChange={setDuration}
        />
      </PageHeader>

      <div className="space-y-6 mt-6">
        <InsightsAnalytics duration={duration} intent="secondary" />
        <div className="items-start grid grid-cols-1 md:grid-cols-2 gap-6">
          <CategoriesBreakDownCard duration={duration} />
          <AccountsBreakDownCard
            type="expense"
            duration={duration}
            title="Expense Breakdown"
          />
        </div>
      </div>
    </Page>
  );
}

function CategoriesBreakDownCard({ duration }) {
  const { data, isLoading, isPlaceholderData } = useExpenseCategoriesBreakdown({
    type: "expense",
    calendar: "AD",
    duration,
  });
  return isLoading || data?.length > 0 ? (
    <DashboardCard>
      <DashboardHeader>
        <HeadingMd>
          Categories Breakdown ({DURATION_TITLE_MAPPING[duration]})
        </HeadingMd>
      </DashboardHeader>
      <DashboardContent>
        <InsightList isPlaceholderData={isPlaceholderData}>
          {isLoading ? (
            <InsightItemSkeleton />
          ) : (
            data?.map(({ idx, total_transactions, total_amount, name }) => (
              <InsightItem
                key={idx}
                name={name}
                totalAmount={total_amount}
                totalTransactions={total_transactions}
              />
            ))
          )}
        </InsightList>
      </DashboardContent>
    </DashboardCard>
  ) : null;
}

function useExpenseCategoriesBreakdown(params = {}) {
  return useQuery({
    queryKey: [
      "business",
      "dashboard",
      "expense",
      "category",
      "breakdown",
      params,
    ],

    placeholderData: keepPreviousData,
    queryFn: async () => {
      const response = await authAxios.get("/reports/expenses-breakdown/", {
        params,
      });
      return response.data;
    },
  });
}

DashboardLayoutWrapper(ExpenseInsightsPage);
