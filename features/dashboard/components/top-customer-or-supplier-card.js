import React from "react";
import {
  DashboardCard,
  DashboardContent,
  DashboardHeader,
} from "./dashboard-card";
import { HeadingMd } from "@/components/ui/typography";
import { InsightItem, InsightItemSkeleton, InsightList } from "./insight-item";
import Avatar from "@/components/avatar";
import { getFirstCharUpperCase } from "@/utils";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { authAxios } from "@/lib/axios";
import { DURATION_TITLE_MAPPING } from "./insights-page-actions";

const TYPE_TITLE_MAPPING = {};

function TopCustomerOrSupplierCard({ title, type, duration }) {
  const {
    data: topCustomers,
    isLoading,
    isPlaceholderData,
  } = usePartiesBreakdown({
    type,
    duration,
    calendar: "AD",
  });

  return isLoading || topCustomers?.length > 0 ? (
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
            topCustomers?.map(
              ({ idx, name, total_transactions, total_amount }) => (
                <InsightItem
                  key={idx}
                  name={name}
                  totalAmount={total_amount}
                  totalTransactions={total_transactions}
                >
                  <Avatar
                    size="2"
                    className="rounded-full"
                    fallback={getFirstCharUpperCase(name)}
                  />
                </InsightItem>
              )
            )
          )}
        </InsightList>
      </DashboardContent>
    </DashboardCard>
  ) : null;
}

function usePartiesBreakdown(params = {}) {
  return useQuery({
    queryKey: ["business", "party", "breakdown", params],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const response = await authAxios.get("/reports/parties-breakdown/", {
        params,
      });
      return response.data;
    },
  });
}

export { TopCustomerOrSupplierCard };
