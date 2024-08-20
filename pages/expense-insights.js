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

export default function ExpenseInsightsPage() {
  return (
    <Page>
      <PageHeader back title="Expense Insights">
        <InsightsPageActions activeIntent="secondary" />
      </PageHeader>

      <div className="space-y-6 mt-6">
        <InsightsAnalytics intent="secondary" title="Expense (Falgun)" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <CategoriesBreakDownCard />
          <ExpenseBreakDown />
        </div>
      </div>
    </Page>
  );
}

function CategoriesBreakDownCard() {
  return (
    <DashboardCard>
      <DashboardHeader>
        <HeadingMd>Categories Breakdown of the Month</HeadingMd>
      </DashboardHeader>
      <DashboardContent>
        <ul>
          {[...Array(10).keys()].map((id) => (
            <li key={id} className="py-4 flex gap-x-3">
              <div className="flex-grow flex flex-col gap-1">
                <BodyMd as="h3" className="font-medium">
                  Legal and other professional fees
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

function ExpenseBreakDown() {
  return (
    <DashboardCard>
      <DashboardHeader>
        <HeadingMd>Expense Breakdown of the Month</HeadingMd>
      </DashboardHeader>
      <DashboardContent>
        <ul>
          {[...Array(10).keys()].map((id) => (
            <li key={id} className="py-4 flex gap-x-3">
              <div className="flex-grow flex flex-col gap-1">
                <BodyMd as="h3" className="font-medium">
                  Legal and other professional fees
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

DashboardLayoutWrapper(ExpenseInsightsPage);
