import React from "react";
import { Page, PageHeader } from "@/components/ui/page";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { ManageTransactionsSection } from "@/components/settings/transactions/manage-transactions-section";
import { NextSeo } from "next-seo";
import { useTranslation } from "next-i18next";

const TransactionsSettingsPage = () => {
  const { t } = useTranslation();
  return (
    <>
      <NextSeo title={t("transactionSettings")} />
      <Page className="bg-secondary px-8 space-y-6 max-w-[620px]">
        <PageHeader title={t("transactionSettings")} />
        <ManageTransactionsSection />
      </Page>
    </>
  );
};

SettingsLayoutWrapper(TransactionsSettingsPage);
export default TransactionsSettingsPage;
