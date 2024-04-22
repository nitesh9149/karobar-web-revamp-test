import { SalesInvoicesPageAction } from "@/components/sales/sales-invoices/actions";
import { Filter } from "@/components/sales/sales-invoices/filter";
import { SalesTable } from "@/components/sales/sales-invoices/sales-table";
import { Page, PageHeader } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import React from "react";

export default function SalesListPage() {
  return (
    <Page>
      <PageHeader title="Sales Invoices (12)">
        <SalesInvoicesPageAction />
      </PageHeader>
      <Filter />
      <SalesTable />
    </Page>
  );
}

DashboardLayoutWrapper(SalesListPage);
