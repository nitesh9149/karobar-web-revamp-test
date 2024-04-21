import { PurchaseReturnPageAction } from "@/components/purchase/purchase-return/actions";
import { Filter } from "@/components/purchase/purchase-return/filter";
import { PurchaseReturnTable } from "@/components/purchase/purchase-return/purchase-return-table";
import { Page, PageHeader } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";

export default function PurchaseReturnListPage() {
  return (
    <Page>
      <PageHeader title="Purchase Return (12)">
        <PurchaseReturnPageAction />
      </PageHeader>
      <Filter />
      <PurchaseReturnTable />
    </Page>
  );
}

DashboardLayoutWrapper(PurchaseReturnListPage);
