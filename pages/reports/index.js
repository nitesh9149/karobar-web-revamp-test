import { ReportsSection } from "@/components/reports/reports-section";
import { Page } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import React from "react";

const ReportsPage = () => {
  return (
    <Page>
      <ReportsSection />
    </Page>
  );
};

DashboardLayoutWrapper(ReportsPage);
export default ReportsPage;
