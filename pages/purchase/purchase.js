import { PurchasePageAction } from "@/components/purchase/purchase/actions";
import { Filter } from "@/components/purchase/purchase/filter";
import { PurchaseTable } from "@/components/purchase/purchase/purchase-table";
import { Page, PageHeader } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";

export default function PurchaseListPage() {
  return (
    <Page>
      <PageHeader title="Purchase Bills (12)">
        <PurchasePageAction />
      </PageHeader>
      <Filter />
      <PurchaseTable />
    </Page>
  );
}

DashboardLayoutWrapper(PurchaseListPage);
