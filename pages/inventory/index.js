import React from "react";
import { Page } from "@/components/ui/page";
import { ItemsTable } from "@/components/inventory/items-list/items-table";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { NextSeo } from "@/lib/next-seo";

export default function ItemsListPage() {
  return (
    <>
      <NextSeo title="items" />
      <Page className="h-full">
        <ItemsTable />
      </Page>
    </>
  );
}

DashboardLayoutWrapper(ItemsListPage);
