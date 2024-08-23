import { authAxios } from "@/lib/axios";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import React from "react";
import {
  DashboardCard,
  DashboardContent,
  DashboardHeader,
} from "./dashboard-card";
import { HeadingMd } from "@/components/ui/typography";
import { InsightItem, InsightItemSkeleton, InsightList } from "./insight-item";
import { capitalize, cn } from "@/utils";
import { PAYMENT_ACCOUNT_TYPE_ICON_CLASSNAME_MAPPINGS } from "@/data/constants";
import { DURATION_TITLE_MAPPING } from "./insights-page-actions";

function AccountsBreakDownCard({ duration, title, type }) {
  const {
    data: accountsBreakdown,
    isLoading,
    isPlaceholderData,
  } = useAccountsBreakdown({
    type,
    duration,
    calendar: "BS",
  });

  return (
    <DashboardCard>
      <DashboardHeader>
        <HeadingMd>
          {title} ({DURATION_TITLE_MAPPING[duration]})
        </HeadingMd>
      </DashboardHeader>

      <DashboardContent>
        <InsightList isPlaceholderData={isPlaceholderData}>
          {isLoading ? (
            <InsightItemSkeleton rows={3} />
          ) : (
            Object.entries(accountsBreakdown).map(
              ([accountType, { total_transactions, total_amount }]) => {
                const paymentAccountType =
                  PAYMENT_ACCOUNT_TYPE_ICON_CLASSNAME_MAPPINGS[accountType];

                return (
                  <InsightItem
                    key={accountType}
                    name={capitalize(accountType)}
                    totalAmount={total_amount}
                    totalTransactions={total_transactions}
                  >
                    <figure
                      className={cn(
                        "flex items-center justify-center w-12 h-12 rounded-full",
                        paymentAccountType.className
                      )}
                    >
                      {paymentAccountType.icon}
                    </figure>
                  </InsightItem>
                );
              }
            )
          )}
        </InsightList>
      </DashboardContent>
    </DashboardCard>
  );
}

function useAccountsBreakdown(params = {}) {
  return useQuery({
    queryKey: ["business", "accounts", "breakdown", params],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const response = await authAxios.get("/reports/accounts-breakdown/", {
        params,
      });
      return response.data;
    },
  });
}

export { AccountsBreakDownCard };
