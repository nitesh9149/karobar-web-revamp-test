import React from "react";
import { ReportsSection } from "@/components/reports/reports-section";
import { Page } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { NextSeo } from "@/lib/next-seo";

const ReportsPage = () => {
  return (
    <>
      <NextSeo title="reports" />
      <Page>
        <ReportsSection />
      </Page>
    </>
  );
};

DashboardLayoutWrapper(ReportsPage);
export default ReportsPage;
