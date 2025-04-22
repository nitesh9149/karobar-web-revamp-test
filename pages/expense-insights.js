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
import {
  InsightItem,
  InsightItemSkeleton,
  InsightLink,
  InsightList,
} from "@/features/dashboard/components/insight-item";
import { useExpenseCategoriesBreakdown } from "@/features/dashboard/queries-mutations";
import { NextSeo } from "next-seo";
import { useTranslation } from "next-i18next";

export default function ExpenseInsightsPage() {
  const { t } = useTranslation();
  const [duration, setDuration] = useState(INSIGHT_DURATIONS.monthly);
  return (
    <Page>
      <NextSeo title="Expense Insights" />
      <PageHeader back title={t("expenseInsights")}>
        <InsightsPageActions
          value={duration}
          activeIntent="secondary"
          onValueChange={setDuration}
        />
      </PageHeader>

      <div className="space-y-6 mt-6">
        <InsightsAnalytics
          type="expense"
          intent="secondary"
          duration={duration}
        />
        <div className="items-start grid grid-cols-1 md:grid-cols-2 gap-6">
          <AccountsBreakDownCard
            type="expense"
            duration={duration}
            title={t("expenseBreakdown")}
          />
          <CategoriesBreakDownCard duration={duration} />
        </div>
      </div>
    </Page>
  );
}

function CategoriesBreakDownCard({ duration }) {
  const { t } = useTranslation();
  const { data, isLoading, isPlaceholderData } = useExpenseCategoriesBreakdown({
    duration,
  });

  return isLoading || data?.length > 0 ? (
    <DashboardCard>
      <DashboardHeader>
        <HeadingMd>
          {t("categoriesBreakdown")}({t(DURATION_TITLE_MAPPING[duration])})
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
          {data?.length === 5 ? (
            <InsightLink
              href={`/expense/top/categories-breakdown`}
              label="View all Categories Breakdown"
            />
          ) : null}
        </InsightList>
      </DashboardContent>
    </DashboardCard>
  ) : null;
}

DashboardLayoutWrapper(ExpenseInsightsPage);
