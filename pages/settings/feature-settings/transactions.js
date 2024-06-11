import React from "react";
import { Page, PageHeader } from "@/components/ui/page";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { ManageTransactionsSection } from "@/components/settings/transactions/manage-transactions-section";
import { useTransactionSettings } from "@/query-mutations/transaction-settings";
import { Skeleton } from "@/components/ui/skeleton";

const TransactionsSettingsPage = () => {
  const { data: settings, isLoading } = useTransactionSettings();
  return (
    <Page className="bg-secondary px-8 space-y-6 max-w-[620px]">
      <PageHeader title="Transaction Settings" />
      {isLoading ? (
        <TransactionSettingsSkeleton />
      ) : (
        <ManageTransactionsSection settings={settings} />
      )}
    </Page>
  );
};
const TransactionSettingsSkeleton = () => {
  return (
    <div className="space-y-8 w-full max-w-[620px]">
      <div className="space-y-4">
        <Skeleton className="rounded-4 h-[100px] w-full" />
        <Skeleton className="rounded-4 h-20 w-full" />
        <Skeleton className="rounded-4 h-20 w-full" />
      </div>
      <div className="space-y-2">
        <Skeleton className="rounded-4 h-5 w-1/4" />
        <Skeleton className="rounded-4 h-[230px] w-full" />
      </div>
    </div>
  );
};

SettingsLayoutWrapper(TransactionsSettingsPage);
export default TransactionsSettingsPage;
