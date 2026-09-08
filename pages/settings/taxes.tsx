import React, { Fragment } from "react";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import { AddTaxRateDialog } from "@/components/settings/taxes/add-tax-rate-dialog";
import { TaxRatesTable } from "@/components/settings/taxes/tax-rates-table";
import { SettingsLayoutWrapper } from "@/layouts/settings";

import { NextSeo } from "@/lib/next-seo";

const TaxesSettingsPage = () => {
  return (
    <Fragment>
      <NextSeo title="manageTaxRates" />
      <Page className="h-full">
        <div className="max-w-[620px] h-full">
          <PageHeader title="manageTaxRates">
            <PageActions>
              <AddTaxRateDialog />
            </PageActions>
          </PageHeader>
          <TaxRatesTable />
        </div>
      </Page>
    </Fragment>
  );
};

SettingsLayoutWrapper(TaxesSettingsPage);
export default TaxesSettingsPage;
