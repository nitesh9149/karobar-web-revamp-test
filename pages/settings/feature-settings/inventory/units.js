import { UnitsTable } from "@/components/inventory/units/units-table";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import { AddEditUnitDailog } from "@/components/inventory/units/add-edit-unit-dailog";
import { NextSeo } from "next-seo";
import { SettingsLayoutWrapper } from "@/layouts/settings";

export const metadata = {
  title: "All Measuring Units",
};

export default function UnitsListPage() {
  return (
    <>
      <NextSeo title="Measuring Unit" />
      <Page className="h-full">
        <div className="max-w-[620px] h-full">
          <PageHeader back title="All Measuring Units">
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
