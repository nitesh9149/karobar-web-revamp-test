import React from "react";
import { Page } from "@/components/ui/page";
import { ItemsTable } from "@/components/inventory/items-list/items-table";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { NextSeo } from "next-seo";

export default function ItemsListPage() {
  return (
    <>
      <NextSeo title="Items" />
      <Page className="h-full">
        <ItemsTable />
      </Page>
    </>
  );
}

DashboardLayoutWrapper(ItemsListPage, "view_item");
