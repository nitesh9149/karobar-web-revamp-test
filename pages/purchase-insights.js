import Avatar from "@/components/avatar";
import { InsightsAnalytics } from "@/components/insights-analytics";
import { InsightsPageActions } from "@/components/insights-page-actions";
import { Page, PageHeader } from "@/components/ui/page";
import { BodyMd, BodySm, HeadingMd } from "@/components/ui/typography";
import {
  DashboardCard,
  DashboardContent,
  DashboardHeader,
} from "@/features/dashboard/components/dashboard-card";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import React from "react";

export default function PurchaseInsightsPage() {
  return (
    <Page>
      <PageHeader back title="Purchase Insights">
        <InsightsPageActions activeIntent="blue" />
      </PageHeader>
      <div className="mt-6 space-y-6">
        <InsightsAnalytics intent="blue" title="Total Purchase (Falgun)" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          <TopSuppliersCard />
          <div className="space-y-6">
            <PurchaseBreakDownCard />
            <TopPurchasedItemsCard />
          </div>
        </div>
      </div>
    </Page>
  );
}

function TopSuppliersCard() {
  return (
    <DashboardCard>
      <DashboardHeader>
        <HeadingMd>Top Suppliers of the Month</HeadingMd>
      </DashboardHeader>
      <DashboardContent>
        <ul>
          {[...Array(6).keys()].map((id) => (
            <li key={id} className="py-4 flex gap-x-3">
              <Avatar fallback={"R"} size="2" className="rounded-full" />
              <div className="flex-grow flex flex-col gap-1">
                <BodyMd as="h3" className="font-medium">
                  Rakesh Shahi
                </BodyMd>
                <BodySm>200 pcs sold</BodySm>
              </div>
              <BodyMd as="span" className="flex-shrink-0 font-semibold">
                Rs. 70,000
              </BodyMd>
            </li>
          ))}
        </ul>
      </DashboardContent>
    </DashboardCard>
  );
}

function PurchaseBreakDownCard() {
  return (
    <DashboardCard>
      <DashboardHeader>
        <HeadingMd>Purchase Breakdown of the Month</HeadingMd>
      </DashboardHeader>
      <DashboardContent>
        <ul>
          {[...Array(6).keys()].map((id) => (
            <li key={id} className="py-4 flex gap-x-3">
              <Avatar fallback={"R"} size="2" className="rounded-full" />
              <div className="flex-grow flex flex-col gap-1">
                <BodyMd as="h3" className="font-medium">
                  Coke
                </BodyMd>
                <BodySm>200 pcs purchased</BodySm>
              </div>
              <BodyMd as="span" className="flex-shrink-0 font-semibold">
                Rs. 70,000
              </BodyMd>
            </li>
          ))}
        </ul>
      </DashboardContent>
    </DashboardCard>
  );
}

function TopPurchasedItemsCard() {
  return (
    <DashboardCard>
      <DashboardHeader>
        <HeadingMd>Top Purchased Items of the Month</HeadingMd>
      </DashboardHeader>
      <DashboardContent>
        <ul>
          {[...Array(6).keys()].map((id) => (
            <li key={id} className="py-4 flex gap-x-3">
              <Avatar fallback={"R"} size="2" className="rounded-full" />
              <div className="flex-grow flex flex-col gap-1">
                <BodyMd as="h3" className="font-medium">
                  Coke
                </BodyMd>
                <BodySm>200 pcs purchased</BodySm>
              </div>
              <BodyMd as="span" className="flex-shrink-0 font-semibold">
                Rs. 70,000
              </BodyMd>
            </li>
          ))}
        </ul>
      </DashboardContent>
    </DashboardCard>
  );
}

DashboardLayoutWrapper(PurchaseInsightsPage);
