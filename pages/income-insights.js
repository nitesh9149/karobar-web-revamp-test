import React, { useState } from "react";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { Page, PageHeader } from "@/components/ui/page";
import {
  DURATION_TITLE_MAPPING,
  INSIGHT_DURATIONS,
  InsightsPageActions,
} from "@/features/dashboard/components/insights-page-actions";
import { InsightsAnalytics } from "@/features/dashboard/components/insights-analytics";
import { AccountsBreakDownCard } from "@/features/dashboard/components/accounts-breakdown-card";
import {
  DashboardCard,
  DashboardContent,
  DashboardHeader,
} from "@/features/dashboard/components/dashboard-card";
import { HeadingMd } from "@/components/ui/typography";
import {
  InsightItem,
  InsightItemSkeleton,
  InsightLink,
  InsightList,
} from "@/features/dashboard/components/insight-item";
import { useIncomeCategoriesBreakdown } from "@/features/dashboard/queries-mutations";
import { useTranslation } from "@/lib/next-i18next";
import { NextSeo } from "@/lib/next-seo";

export default function IncomeInsightsPage() {
  const [duration, setDuration] = useState(INSIGHT_DURATIONS.monthly);

  return (
    <Page>
      <NextSeo title="incomeInsights" />
      <PageHeader back title="incomeInsights">
        <InsightsPageActions
          activeIntent="primary"
          value={duration}
          onValueChange={setDuration}
        />
      </PageHeader>
      <div className="space-y-6 mt-6">
        <InsightsAnalytics type="income" duration={duration} />
        <div className="grid md:grid-cols-2 gap-6 items-start">
          <CategoriesBreakDownCard duration={duration} />
          <AccountsBreakDownCard
            type="income"
            duration={duration}
            title="incomeBreakdown"
          />
        </div>
      </div>
    </Page>
  );
}

function CategoriesBreakDownCard({ duration }) {
  const { t } = useTranslation();
  const { data, isLoading, isPlaceholderData } = useIncomeCategoriesBreakdown({
    duration,
  });

  return isLoading || data?.length > 0 ? (
    <DashboardCard>
      <DashboardHeader>
        <HeadingMd>
          {t("categoriesBreakdown")} ({t(DURATION_TITLE_MAPPING[duration])})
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
              label="viewAllCategoriesBreakdown"
              href={"/income/top/categories-breakdown"}
            />
          ) : null}
        </InsightList>
      </DashboardContent>
    </DashboardCard>
  ) : null;
}

DashboardLayoutWrapper(IncomeInsightsPage);
