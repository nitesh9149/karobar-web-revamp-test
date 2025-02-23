import React from "react";
import { NextSeo } from "next-seo";
import { Page } from "@/components/ui/page";
import { ItemsTable } from "@/components/inventory/items-list/items-table";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useTranslation } from "next-i18next";

export default function ItemsListPage() {
  const { t } = useTranslation();
  return (
    <>
      <NextSeo title={t("items")} />
      <Page className="h-full">
        <ItemsTable />
      </Page>
    </>
  );
}

DashboardLayoutWrapper(ItemsListPage);
