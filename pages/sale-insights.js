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

export default function SalesInsightsPage() {
  return (
    <Page>
      <PageHeader back title="Sales Insights">
        <InsightsPageActions />
      </PageHeader>

      <div className="space-y-6 mt-6">
        <InsightsAnalytics title="Total Sales (Falgun)" />
        <div className="grid md:grid-cols-2 gap-6 items-start">
          <div className="space-y-6">
            <TopCustomerCard />
          </div>
          <div className="space-y-6">
            <SalesBreakDownCard />
            <TopSellingItemCard />
          </div>
        </div>
      </div>
    </Page>
  );
}

function TopSellingItemCard() {
  return (
    <DashboardCard>
      <DashboardHeader>
        <HeadingMd>Top Selling Items of the Month</HeadingMd>
      </DashboardHeader>
      <DashboardContent>
        <ul>
          {[...Array(6).keys()].map((id) => (
            <li key={id} className="py-4 flex gap-x-3">
              <Avatar fallback={"C"} size="2" className="rounded-full" />
              <div className="flex-grow flex flex-col gap-1">
                <BodyMd as="h3" className="font-medium">
                  Coke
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

function SalesBreakDownCard() {
  return (
    <DashboardCard>
      <DashboardHeader>
        <HeadingMd>Sales Breakdown of the Month</HeadingMd>
      </DashboardHeader>
      <DashboardContent>
        <ul>
          {[...Array(6).keys()].map((id) => (
            <li key={id} className="py-4 flex gap-x-3">
              <figure className="w-12 h-12 rounded-full bg-fill-orange"></figure>
              <div className="flex-grow flex flex-col gap-1">
                <BodyMd as="h3" className="font-medium">
                  Cash on Hand
                </BodyMd>
                <BodySm>200 transactions</BodySm>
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

function TopCustomerCard() {
  return (
    <DashboardCard>
      <DashboardHeader>
        <HeadingMd>Top Customers of the Month</HeadingMd>
      </DashboardHeader>
      <DashboardContent>
        <ul>
          {[...Array(10).keys()].map((id) => (
            <li key={id} className="py-4 flex gap-x-3">
              <Avatar fallback={"R"} size="2" className="rounded-full" />
              <div className="flex-grow flex flex-col gap-1">
                <BodyMd as="h3" className="font-medium">
                  Rakesh Shahi
                </BodyMd>
                <BodySm>200 transactions</BodySm>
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

DashboardLayoutWrapper(SalesInsightsPage);
