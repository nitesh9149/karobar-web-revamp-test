import { UnitsTable } from "@/components/inventory/units/units-table";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import { AddEditUnitDailog } from "@/components/inventory/units/add-edit-unit-dailog";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { NextSeo } from "@/lib/next-seo";

export default function UnitsListPage() {
  return (
    <>
      <NextSeo title="measuringUnit" />
      <Page className="h-full">
        <div className="max-w-[620px] h-full">
          <PageHeader back title="allMeasuringUnits">
            <PageActions>
              <AddEditUnitDailog />
            </PageActions>
          </PageHeader>
          <UnitsTable />
        </div>
      </Page>
    </>
  );
}

SettingsLayoutWrapper(UnitsListPage);
