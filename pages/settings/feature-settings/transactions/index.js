import React, { Fragment } from "react";
import { Page, PageHeader } from "@/components/ui/page";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { ManageTransactionsSection } from "@/components/settings/transactions/manage-transactions-section";

import { NextSeo } from "@/lib/next-seo";

const TransactionsSettingsPage = () => {
  return (
    <Fragment>
      <NextSeo title="transactionSettings" />
      <Page className="bg-secondary px-8 space-y-6 max-w-[620px]">
        <PageHeader title="transactionSettings" />
        <ManageTransactionsSection />
      </Page>
    </Fragment>
  );
};

SettingsLayoutWrapper(TransactionsSettingsPage);
export default TransactionsSettingsPage;
