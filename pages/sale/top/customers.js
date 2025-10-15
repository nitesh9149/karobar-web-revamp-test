import Avatar from "@/components/avatar";
import React, { useMemo, useRef } from "react";
import { useInView } from "react-intersection-observer";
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
import { useInfinitePartiesBreakdown } from "@/features/dashboard/queries-mutations";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { getFirstCharUpperCase } from "@/utils";
import {
  DURATION_TITLE_MAPPING,
  INSIGHT_DURATIONS,
} from "@/features/dashboard/components/insights-page-actions";
import useValidateParams from "@/hooks/use-validate-params";
import { NextSeo } from "@/lib/next-seo";
import { useTranslation } from "@/lib/next-i18next";

function TopCustomers() {
  const { t } = useTranslation();

  const duration = useValidateParams({
    name: "duration",
    obj: INSIGHT_DURATIONS,
    fallback: INSIGHT_DURATIONS.monthly,
  });

  const { data, isLoading, fetchNextPage, isFetchingNextPage, hasNextPage } =
    useInfinitePartiesBreakdown({
      type: "sale",
      duration,
    });

  const containerRef = useRef(null);

  const [lastItemRef] = useInView({
    root: containerRef.current,
    rootMargin: "90px",
    onChange: (inView) => {
      if (inView && !isFetchingNextPage && hasNextPage) {
        fetchNextPage();
      }
    },
  });

  const topCustomers = useMemo(
    () => data?.pages?.flatMap((page) => page.results) ?? [],
    [data?.pages],
  );

  const pageTitle = `${t("topCustomers")} (${t(DURATION_TITLE_MAPPING[duration])})`;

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
              topCustomers?.map(
                (
                  { idx, name, total_transactions, total_amount, party_image },
                  index,
                ) => (
                  <InsightItem
                    key={idx}
                    ref={topCustomers.length - 1 === index ? lastItemRef : null}
                    name={name}
                    type="sale"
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

DashboardLayoutWrapper(TopCustomers);

export default TopCustomers;
