import React from "react";
import { ImportIcon, PlusIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyFooter,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import { Page } from "@/components/ui/page";
import { ItemsTable } from "@/components/inventory/items-list/items-table";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";

export default function ItemsListPage() {
  return (
    <Page className="h-full">
      <ItemsTable />
    </Page>
  );
}

DashboardLayoutWrapper(ItemsListPage);
