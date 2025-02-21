import { ReportsSection } from "@/components/reports/reports-section";
import { Page } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { NextSeo } from "next-seo";
import React from "react";
import { useTranslation } from "next-i18next";

const ReportsPage = () => {
  const { t } = useTranslation();
  return (
    <>
      <NextSeo title={t("reports")} />
      <Page>
        <ReportsSection />
      </Page>
    </>
  );
};

DashboardLayoutWrapper(ReportsPage);
export default ReportsPage;
