import React from "react";
import {
  DashboardCard,
  DashboardContent,
  DashboardHeader,
} from "./dashboard-card";
import { HeadingMd } from "@/components/ui/typography";
import {
  InsightItem,
  InsightItemSkeleton,
  InsightLink,
  InsightList,
} from "./insight-item";
import Avatar from "@/components/avatar";
import { getFirstCharUpperCase } from "@/utils";
import { DURATION_TITLE_MAPPING } from "./insights-page-actions";
import { usePartiesBreakdown } from "../queries-mutations";
import { useTranslation } from "next-i18next";

function TopCustomerOrSupplierCard({ title, type, duration, children }) {
  const { t } = useTranslation();
  const {
    data: topCustomers,
    isLoading,
    isPlaceholderData,
  } = usePartiesBreakdown({ type, duration });

  return isLoading || topCustomers?.length > 0 ? (
    <DashboardCard>
      <DashboardHeader>
        <HeadingMd>
          {t(title)} ({t(DURATION_TITLE_MAPPING[duration])})
        </HeadingMd>
      </DashboardHeader>

      <DashboardContent>
        <InsightList isPlaceholderData={isPlaceholderData}>
          {isLoading ? (
            <InsightItemSkeleton />
          ) : (
            topCustomers?.map(
              ({
                idx,
                name,
                total_transactions,
                total_amount,
                party_image,
              }) => (
                <InsightItem
                  key={idx}
                  name={name}
                  type={type}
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
        </InsightList>
        {topCustomers?.length === 5 ? children : null}
      </DashboardContent>
    </DashboardCard>
  ) : null;
}

export { TopCustomerOrSupplierCard };
