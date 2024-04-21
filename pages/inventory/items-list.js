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
import { Page, PageHeader } from "@/components/ui/page";
import { ItemsTable } from "@/components/inventory/items-list/items-table";
import Filter from "@/components/inventory/items-list/filter";
import { ItemListPageAction } from "@/components/inventory/items-list/actions";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";

export default function ItemsListPage() {
  return (
    <Page>
      <PageHeader title="Items List">
        <ItemListPageAction />
      </PageHeader>
      <Filter />
      <ItemsTable />
    </Page>
  );
}

function EmptyState() {
  return (
    <section className="h-full grid place-items-center">
      <Empty className="max-w-[400px]">
        <EmptyHeader>
          <EmptyTitle>Let&apos;s add your First Item</EmptyTitle>
          <EmptyDescription>
            Click on the add new item button and start managing your items.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyFooter>
          <Button iconStart={PlusIcon}>Add New Item</Button>
          <Button intent="outline" iconStart={ImportIcon}>
            Import Items
          </Button>
        </EmptyFooter>
      </Empty>
    </section>
  );
}

DashboardLayoutWrapper(ItemsListPage);
