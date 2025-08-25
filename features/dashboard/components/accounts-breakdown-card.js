import React from "react";
import { authAxios } from "@/lib/axios";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  DashboardCard,
  DashboardContent,
  DashboardHeader,
} from "./dashboard-card";
import { HeadingMd } from "@/components/ui/typography";
import { InsightItem, InsightItemSkeleton, InsightList } from "./insight-item";
import { cn } from "@/utils";
import { PAYMENT_ACCOUNT_TYPE_ICON_CLASSNAME_MAPPINGS } from "@/data/constants";
import { DURATION_TITLE_MAPPING } from "./insights-page-actions";
import { useUserStore } from "@/stores/user";
import { useTranslation } from "next-i18next";

function AccountsBreakDownCard({ duration, title, type }) {
  const { t } = useTranslation();
  const calendarType = useUserStore((state) => state.preferences.calendarType);

  const {
    data: accountsBreakdown,
    isLoading,
    isPlaceholderData,
  } = useAccountsBreakdown({
    type,
    duration,
    calendar: calendarType,
  });

  return isLoading || accountsBreakdown?.length > 0 ? (
    <DashboardCard>
      <DashboardHeader>
        <HeadingMd>
          {t(title)} ({t(DURATION_TITLE_MAPPING[duration])})
        </HeadingMd>
      </DashboardHeader>

      <DashboardContent>
        <InsightList isPlaceholderData={isPlaceholderData}>
          {isLoading ? (
            <InsightItemSkeleton rows={3} />
          ) : (
            accountsBreakdown?.map(
              ({
                idx,
                account_name,
                account_type,
                total_transactions,
                total_amount,
              }) => {
                const paymentAccountType =
                  PAYMENT_ACCOUNT_TYPE_ICON_CLASSNAME_MAPPINGS[account_type];

                return (
                  <InsightItem
                    key={idx}
                    name={account_name}
                    totalAmount={total_amount}
                    type={type}
                    totalTransactions={total_transactions}
                  >
                    <figure
                      className={cn(
                        "flex items-center justify-center w-12 h-12 rounded-full",
                        paymentAccountType.className,
                      )}
                    >
                      {paymentAccountType.icon}
                    </figure>
                  </InsightItem>
                );
              },
            )
          )}
        </InsightList>
      </DashboardContent>
    </DashboardCard>
  ) : null;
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
