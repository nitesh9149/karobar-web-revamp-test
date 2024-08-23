import React from "react";
import {
  DashboardCard,
  DashboardContent,
  DashboardHeader,
} from "./dashboard-card";
import { HeadingMd } from "@/components/ui/typography";
import { InsightItem, InsightItemSkeleton, InsightList } from "./insight-item";
import Avatar from "@/components/avatar";
import { getInitialsOfFirstTwoWords } from "@/utils";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { authAxios } from "@/lib/axios";
import { DURATION_TITLE_MAPPING } from "./insights-page-actions";

function TopSellingOrPurchasedItemCard({ type, title, duration }) {
  const {
    data: topItems,
    isLoading,
    isPlaceholderData,
  } = useItemsBreakDown({
    type,
    duration,
    calendar: "BS",
  });

  return isLoading || topItems?.length > 0 ? (
    <DashboardCard>
      <DashboardHeader>
        <HeadingMd>
          {title} ({DURATION_TITLE_MAPPING[duration]})
        </HeadingMd>
      </DashboardHeader>
      <DashboardContent>
        <InsightList isPlaceholderData={isPlaceholderData}>
          {isLoading ? (
            <InsightItemSkeleton />
          ) : (
            topItems.map(({ name, total_transactions, total_amount, idx }) => (
              <InsightItem
                key={idx}
                name={name}
                totalAmount={total_amount}
                totalTransactions={total_transactions}
              >
                <Avatar
                  size="2"
                  className="rounded-full"
                  fallback={getInitialsOfFirstTwoWords(name)}
                />
              </InsightItem>
            ))
          )}
        </InsightList>
      </DashboardContent>
    </DashboardCard>
  ) : null;
}

function useItemsBreakDown(params = {}) {
  return useQuery({
    queryKey: ["business", "items", "breakdown", params],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const response = await authAxios.get("/reports/items-breakdown/", {
        params,
      });
      return response.data;
    },
  });
}

export { TopSellingOrPurchasedItemCard };
