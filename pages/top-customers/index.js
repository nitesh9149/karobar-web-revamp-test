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
import { usePartiesBreakdown } from "@/features/dashboard/queries-mutations";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { getFirstCharUpperCase } from "@/utils";
import React from "react";

function TopCustomersPage() {
  // const { data, isLoading } = usePartiesBreakdown({
  //   type: "sale",
  //   duration: "monthly",
  // });

  return null;

  return (
    <Page>
      <PageHeader back title="Top Customers" />
      <DashboardCard className="mt-6 max-w-2xl">
        <DashboardContent>
          <InsightList>
            {isLoading ? (
              <InsightItemSkeleton />
            ) : (
              data?.map(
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
          </InsightList>
        </DashboardContent>
      </DashboardCard>
    </Page>
  );
}

DashboardLayoutWrapper(TopCustomersPage);
export default TopCustomersPage;
