import { UnitsTable } from "@/components/inventory/units/units-table";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { AddEditUnitDailog } from "@/components/inventory/units/add-edit-unit-dailog";

export const metadata = {
  title: "All Measuring Units",
};

export default function UnitsListPage() {
  return (
    <Page>
      <div className="max-w-[620px]">
        <PageHeader title="All Measuring Units">
          <AddEditUnitDailog />
        </PageHeader>
        <UnitsTable />
      </div>
    </Page>
  );
}

DashboardLayoutWrapper(UnitsListPage);
