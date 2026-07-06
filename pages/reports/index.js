import React from "react";
import { ReportsSection } from "@/components/reports/reports-section";
import { Page } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { NextSeo } from "@/lib/next-seo";
import BannerAds from "@/features/banner-and-ads/componentss/banner-ads";

const ReportsPage = () => {
  return (
    <>
      <NextSeo title="reports" />
      <Page>
        <BannerAds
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
