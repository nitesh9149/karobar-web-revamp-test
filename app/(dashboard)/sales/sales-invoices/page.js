import { SalesInvoicesPageAction } from "@/components/sales/sales-invoices/actions";
import { Filter } from "@/components/sales/sales-invoices/filter";
import { SalesTable } from "@/components/sales/sales-invoices/sales-table";
import { Page, PageHeader } from "@/components/ui/page";
import React from "react";

export const metadata = {
  title: "Sales Invoices",
};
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
