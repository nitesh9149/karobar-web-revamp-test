import { ReportsSection } from "@/components/reports/reports-section";
import { Page } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { NextSeo } from "next-seo";
import React from "react";

const ReportsPage = () => {
  return (
    <>
      <NextSeo title="Reports" />
      <Page>
        <ReportsSection />
      </Page>
    </>
  );
};

DashboardLayoutWrapper(ReportsPage);
export default ReportsPage;
