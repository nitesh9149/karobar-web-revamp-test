import { SalesReturnPageAction } from "@/components/sales/sales-return/actions";
import { Filter } from "@/components/sales/sales-return/filter";
import { SalesReturnTable } from "@/components/sales/sales-return/sales-return-table";
import { Page, PageHeader } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";

export default function SalesReturnPage() {
  return (
    <Page>
      <PageHeader title="Sales Return (12)">
        <SalesReturnPageAction />
      </PageHeader>
      <Filter />
      <SalesReturnTable />
    </Page>
  );
}

DashboardLayoutWrapper(SalesReturnPage);
