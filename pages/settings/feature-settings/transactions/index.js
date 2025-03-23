import React from "react";
import { NextSeo } from "next-seo";
import { Page, PageHeader } from "@/components/ui/page";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { ManageTransactionsSection } from "@/components/settings/transactions/manage-transactions-section";

const TransactionsSettingsPage = () => {
  return (
    <>
      <NextSeo title="Transaction Settings" />
      <Page className="bg-secondary px-8 space-y-6 max-w-[620px]">
        <PageHeader title="Transaction Settings" />
        <ManageTransactionsSection />
      </Page>
    </>
  );
};

SettingsLayoutWrapper(TransactionsSettingsPage);
export default TransactionsSettingsPage;
