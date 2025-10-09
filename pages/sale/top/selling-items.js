import React, { useMemo, useRef } from "react";
import { useInView } from "react-intersection-observer";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { Page, PageHeader } from "@/components/ui/page";
import {
  DashboardCard,
  DashboardContent,
} from "@/features/dashboard/components/dashboard-card";
import { useInfiniteItemsBreakdown } from "@/features/dashboard/queries-mutations";
import {
  InsightItem,
  InsightItemSkeleton,
  InsightList,
} from "@/features/dashboard/components/insight-item";
import { getInitialsOfFirstTwoWords } from "@/utils";
import Avatar from "@/components/avatar";
import {
  DURATION_TITLE_MAPPING,
  INSIGHT_DURATIONS,
} from "@/features/dashboard/components/insights-page-actions";
import useValidateParams from "@/hooks/use-validate-params";
import { NextSeo } from "@/lib/next-seo";
import { useTranslation } from "@/lib/next-i18next";

function TopSellingItems() {
  const { t } = useTranslation();

  const duration = useValidateParams({
    name: "duration",
    obj: INSIGHT_DURATIONS,
    fallback: INSIGHT_DURATIONS.monthly,
  });

  const { data, hasNextPage, isFetchingNextPage, isLoading, fetchNextPage } =
    useInfiniteItemsBreakdown({ type: "sale", duration });

  const containerRef = useRef(null);

  const [lastElementRef] = useInView({
    rootMargin: "90px",
    root: containerRef.current,
    onChange: (inView) => {
      if (!isFetchingNextPage && hasNextPage && inView) {
        fetchNextPage();
      }
    },
  });

  const topSellingItems = useMemo(
    () => data?.pages?.flatMap((page) => page.results) ?? [],
    [data?.pages],
  );

  const pageTitle = `${t("topSellingItems")} (${t(DURATION_TITLE_MAPPING[duration])})`;
  return (
    <Page>
      <NextSeo title={pageTitle} />
      <PageHeader back title={pageTitle} />
      <DashboardCard
        ref={containerRef}
        className="mt-6 max-h-[500px] max-w-2xl overflow-y-auto scrollbar-thin"
      >
        <DashboardContent>
          <InsightList>
            {isLoading ? (
              <InsightItemSkeleton rows={8} />
            ) : (
              topSellingItems.map(
                (
                  {
                    item_image,
                    primary_unit_title,
                    name,
                    total_quantity,
                    total_amount,
                    idx,
                  },
                  index,
                ) => (
                  <InsightItem
                    key={idx}
                    ref={
                      topSellingItems.length - 1 === index
                        ? lastElementRef
                        : null
                    }
                    name={name}
                    totalAmount={total_amount}
                    totalQuantity={total_quantity}
                    primaryUnit={primary_unit_title}
                  >
                    <Avatar
                      size="2"
                      src={item_image}
                      alt={name}
                      className="rounded-full"
                      fallback={getInitialsOfFirstTwoWords(name)}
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

DashboardLayoutWrapper(TopSellingItems);

export default TopSellingItems;
