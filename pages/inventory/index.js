import React from "react";
import { Page } from "@/components/ui/page";
import { ItemsTable } from "@/components/inventory/items-list/items-table";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { NextSeo } from "@/lib/next-seo";
import BannerAdSection from "@/features/banner-and-ads/componentss/banner-ad-section";

export default function ItemsListPage() {
  return (
    <>
      <NextSeo title="items" />
      <Page className="h-full">
        <BannerAdSection
          bannerSectionName="webInventoryPage"
          className="h-[100px] -mb-[100px]"
        />
        <ItemsTable />
      </Page>
    </>
  );
}

DashboardLayoutWrapper(ItemsListPage);
