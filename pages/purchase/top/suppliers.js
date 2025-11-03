import Avatar from "@/components/avatar";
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
import { useInfinitePartiesBreakdown } from "@/features/dashboard/queries-mutations";
import useValidateParams from "@/hooks/use-validate-params";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useTranslation } from "@/lib/next-i18next";
import { NextSeo } from "@/lib/next-seo";
import { getFirstCharUpperCase } from "@/utils";
import React, { useMemo, useRef } from "react";
import { useInView } from "react-intersection-observer";

function TopSuppliersPage() {
  const { t } = useTranslation();

  const duration = useValidateParams({
    name: "duration",
    obj: INSIGHT_DURATIONS,
    fallback: INSIGHT_DURATIONS.monthly,
  });

  const { data, isLoading, fetchNextPage, isFetchingNextPage, hasNextPage } =
    useInfinitePartiesBreakdown({
      type: "purchase",
      duration,
    });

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

  const topSuppliers = useMemo(
    () => data?.pages?.flatMap((page) => page.results),
    [data?.pages],
  );

  const pageTitle = `${t("topSuppliers")} (${t(DURATION_TITLE_MAPPING[duration])})`;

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
              topSuppliers?.map(
                (
                  { idx, name, total_transactions, total_amount, party_image },
                  index,
                ) => (
                  <InsightItem
                    key={idx}
                    type="purchase"
                    ref={topSuppliers.length - 1 === index ? lastItemRef : null}
                    name={name}
                    totalAmount={total_amount}
                    totalTransactions={total_transactions}
                  >
                    <Avatar
                      size="2"
                      alt={name}
                      src={party_image}
                      className="rounded-full"
                      fallback={getFirstCharUpperCase(name)}
                    />
                  </InsightItem>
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

DashboardLayoutWrapper(TopSuppliersPage);
export default TopSuppliersPage;
