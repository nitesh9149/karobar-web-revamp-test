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

export default function PurchaseInsightsPage() {
  const [duration, setDuration] = useState(INSIGHT_DURATIONS.monthly);
  return (
    <Page>
      <NextSeo title="purchaseInsights" />
      <PageHeader back title="purchaseInsights">
        <InsightsPageActions
          value={duration}
          activeIntent="blue"
          onValueChange={setDuration}
        />
      </PageHeader>
      <div className="mt-6 space-y-6">
        <InsightsAnalytics type="purchase" duration={duration} intent="blue" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          <div className="space-y-6">
            <AccountsBreakDownCard
              type="purchase"
              duration={duration}
              title="purchaseBreakdown"
            />
            <TopSellingOrPurchasedItemCard
              type="purchase"
              duration={duration}
              title="topPurchasedItems"
            >
              <InsightLink
                label="viewAllPurchasedItems"
                href={`/purchase/top/purchased-items?duration=${duration}`}
              />
            </TopSellingOrPurchasedItemCard>
          </div>
          <div>
            <TopCustomerOrSupplierCard
              type="purchase"
              duration={duration}
              title="topSuppliers"
            >
              <InsightLink
                label="viewAllSuppliers"
                href={`/purchase/top/suppliers?duration=${duration}`}
              />
            </TopCustomerOrSupplierCard>
          </div>
        </div>
      </div>
    </Page>
  );
}

DashboardLayoutWrapper(PurchaseInsightsPage);
