import { UnitsTable } from "@/components/inventory/units/units-table";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import { AddEditUnitDailog } from "@/components/inventory/units/add-edit-unit-dailog";
import { NextSeo } from "next-seo";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { useTranslation } from "next-i18next";

export default function UnitsListPage() {
  const { t } = useTranslation();
  return (
    <>
      <NextSeo title={t("measuringUnit")} />
      <Page className="h-full">
        <div className="max-w-[620px] h-full">
          <PageHeader back title={t("allMeasuringUnits")}>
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
