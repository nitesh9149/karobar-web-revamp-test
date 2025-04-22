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
import { NextSeo } from "next-seo";
import { useTranslation } from "next-i18next";
import { InsightLink } from "@/features/dashboard/components/insight-item";

export default function PurchaseInsightsPage() {
  const { t } = useTranslation();
  const [duration, setDuration] = useState(INSIGHT_DURATIONS.monthly);
  return (
    <Page>
      <NextSeo title="Purchase Insights" />
      <PageHeader back title={t("purchaseInsights")}>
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
              title={t("purchaseBreakdown")}
            />
            <TopSellingOrPurchasedItemCard
              type="purchase"
              duration={duration}
              title={t("topPurchasedItems")}
            >
              <InsightLink
                href={`/purchase/top/purchased-items?duration=${duration}`}
                label="View all Purchased Items"
              />
            </TopSellingOrPurchasedItemCard>
          </div>
          <div>
            <TopCustomerOrSupplierCard
              type="purchase"
              duration={duration}
              title={t("topSuppliers")}
            >
              <InsightLink
                href={`/purchase/top/suppliers?duration=${duration}`}
                label="View all Suppliers"
              />
            </TopCustomerOrSupplierCard>
          </div>
        </div>
      </div>
    </Page>
  );
}

DashboardLayoutWrapper(PurchaseInsightsPage);
