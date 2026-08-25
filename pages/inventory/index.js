import React from "react";
import { Page } from "@/components/ui/page";
import { ItemsTable } from "@/components/inventory/items-list/items-table";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { NextSeo } from "@/lib/next-seo";
import BannerAds from "@/features/banner-and-ads/componentss/banner-ads";

export default function ItemsListPage() {
  return (
    <>
      <NextSeo title="items" />
      <Page className="h-full">
        <BannerAds
          bannerSectionName="webInventoryPage"
          className="h-[100px] mb-6"
        />
        <ItemsTable />
      </Page>
    </>
  );
}

DashboardLayoutWrapper(ItemsListPage);
