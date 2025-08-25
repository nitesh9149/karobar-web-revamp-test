import React, { useState } from "react";
import { InsightsAnalytics } from "@/features/dashboard/components/insights-analytics";
import {
  INSIGHT_DURATIONS,
  InsightsPageActions,
} from "@/features/dashboard/components/insights-page-actions";
import { Page, PageHeader } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { AccountsBreakDownCard } from "@/features/dashboard/components/accounts-breakdown-card";
import { TopCustomerOrSupplierCard } from "@/features/dashboard/components/top-customer-or-supplier-card";
import { TopSellingOrPurchasedItemCard } from "@/features/dashboard/components/top-selling-or-purchased-item-card";
import { InsightLink } from "@/features/dashboard/components/insight-item";
import { NextSeo } from "@/lib/next-seo";

export default function SalesInsightsPage() {
  const [duration, setDuration] = useState(INSIGHT_DURATIONS.monthly);

  return (
    <Page>
      <NextSeo title="salesInsights" />
      <PageHeader back title="salesInsights">
        <InsightsPageActions
          activeIntent="primary"
          value={duration}
          onValueChange={setDuration}
        />
      </PageHeader>

      <div className="space-y-6 mt-6">
        <InsightsAnalytics duration={duration} type="sale" />
        <div className="grid md:grid-cols-2 gap-6 items-start">
          <div className="space-y-6">
            <AccountsBreakDownCard
              type="sale"
              duration={duration}
              title="salesBreakdown"
            />
            <TopSellingOrPurchasedItemCard
              type="sale"
              duration={duration}
              title="topSellingItems"
            >
              <InsightLink
                label="viewAllItems"
                href={`/sale/top/selling-items?duration=${duration}`}
              />
            </TopSellingOrPurchasedItemCard>
          </div>
          <div className="space-y-6">
            <TopCustomerOrSupplierCard
              type="sale"
              duration={duration}
              title="topCustomers"
            >
              <InsightLink
                label="viewAllCustomers"
                href={`/sale/top/customers?duration=${duration}`}
              />
            </TopCustomerOrSupplierCard>
          </div>
        </div>
      </div>
    </Page>
  );
}

DashboardLayoutWrapper(SalesInsightsPage);
