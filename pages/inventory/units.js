import { UnitsPageAction } from "@/components/inventory/units/actions";
import { Filter } from "@/components/inventory/units/filter";
import { UnitsTable } from "@/components/inventory/units/units-table";
import { Page, PageHeader } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";

export const metadata = {
  title: "All Measuring Units",
};

export default function UnitsListPage() {
  return (
    <Page>
      <div className="max-w-[620px]">
        <PageHeader title="All Measuring Units">
          <UnitsPageAction />
        </PageHeader>
        <Filter />
        <UnitsTable />
      </div>
    </Page>
  );
}

DashboardLayoutWrapper(UnitsListPage);
