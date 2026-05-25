import React from "react";
import { ReportsSection } from "@/components/reports/reports-section";
import { Page } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { NextSeo } from "@/lib/next-seo";
import BannerAdSection from "@/features/banner-and-ads/componentss/banner-ad-section";

const ReportsPage = () => {
  return (
    <>
      <NextSeo title="reports" />
      <Page>
        <BannerAdSection
          bannerSectionName="webReportsPage"
          className="h-[100px] mb-6"
        />
        <ReportsSection />
      </Page>
    </>
  );
};

DashboardLayoutWrapper(ReportsPage);
export default ReportsPage;
