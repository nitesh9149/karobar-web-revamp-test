import { Page, PageHeader } from "@/components/ui/page";
import {
  DashboardCard,
  DashboardContent,
} from "@/features/dashboard/components/dashboard-card";
import {
  InsightItem,
  InsightItemSkeleton,
  InsightList,
} from "@/features/dashboard/components/insight-item";
import {
  DURATION_TITLE_MAPPING,
  INSIGHT_DURATIONS,
} from "@/features/dashboard/components/insights-page-actions";
import { useInfiniteExpenseCategoriesBreakdown } from "@/features/dashboard/queries-mutations";
import useValidateParams from "@/hooks/use-validate-params";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useTranslation } from "@/lib/next-i18next";
import { NextSeo } from "@/lib/next-seo";
import React, { useMemo, useRef } from "react";
import { useInView } from "react-intersection-observer";

function ExpenseCategoriesBreakdownPage() {
  const { t } = useTranslation();

  const duration = useValidateParams({
    name: "duration",
    obj: INSIGHT_DURATIONS,
    fallback: INSIGHT_DURATIONS.monthly,
  });

  const { data, isLoading, fetchNextPage, isFetchingNextPage, hasNextPage } =
    useInfiniteExpenseCategoriesBreakdown({ duration });

  const containerRef = useRef();

  const [lastItemRef] = useInView({
    root: containerRef.current,
    rootMargin: "90px",
    onChange: (inView) => {
      if (inView && !isFetchingNextPage && hasNextPage) {
        fetchNextPage();
      }
    },
  });

  const topExpenseCategories = useMemo(
    () => data?.pages?.flatMap((page) => page.results),
    [data?.pages],
  );

  const pageTitle = `${t("categoriesBreakdown")} (${t(DURATION_TITLE_MAPPING[duration])})`;

  return (
    <Page>
      <NextSeo title={pageTitle} />
      <PageHeader back title={pageTitle} />
      <DashboardCard
        ref={containerRef}
        className="max-h-[500px] scrollbar-thin overflow-y-auto mt-6 max-w-2xl"
      >
        <DashboardContent>
          <InsightList>
            {isLoading ? (
              <InsightItemSkeleton rows={8} />
            ) : (
              topExpenseCategories?.map(
                ({ idx, total_transactions, total_amount, name }, index) => (
                  <InsightItem
                    key={idx}
                    ref={
                      topExpenseCategories.length - 1 === index
                        ? lastItemRef
                        : null
                    }
                    name={name}
                    totalAmount={total_amount}
                    totalTransactions={total_transactions}
                  />
                ),
              )
            )}
            {isFetchingNextPage && <InsightItemSkeleton rows={2} />}
          </InsightList>
        </DashboardContent>
      </DashboardCard>
    </Page>
  );
}

DashboardLayoutWrapper(ExpenseCategoriesBreakdownPage);

export default ExpenseCategoriesBreakdownPage;
