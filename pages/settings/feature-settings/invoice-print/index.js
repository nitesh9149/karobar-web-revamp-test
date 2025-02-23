import React from "react";
import { Page, PageHeader } from "@/components/ui/page";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { Skeleton } from "@/components/ui/skeleton";
import { NextSeo } from "next-seo";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import { ManageInvoiceSettingsSection } from "@/components/settings/invoice-print/manage-invoice-settings";
import { useTranslation } from "next-i18next";

const InvoicePrintSettingsPage = () => {
  const { t } = useTranslation();
  const { data: paymentMethods, isLoading } = usePaymentAccounts();
  return (
    <>
      <NextSeo title={t("invoicePrintSettings")} />
      <Page className="bg-secondary px-8 max-w-[620px] space-y-6">
        <PageHeader title={t("invoicePrintSettings")} />
        {isLoading ? (
          <InvoiceSettingsSkeleton />
        ) : (
          <ManageInvoiceSettingsSection paymentMethods={paymentMethods} />
        )}
      </Page>
    </>
  );
};

const InvoiceSettingsSkeleton = () => {
  return (
    <div className="space-y-4 w-full lg:max-w-[620px]">
      <Skeleton className="rounded-4 h-20 w-full" />
      <div className="space-y-2">
        <Skeleton className="rounded-4 h-5 w-1/3" />
        <Skeleton className="rounded-4 h-[240px] w-full" />
      </div>
      <div className="space-y-2">
        <Skeleton className="rounded-4 h-5 w-1/4" />
        <Skeleton className="rounded-4 h-[160px] w-full" />
      </div>
      <div className="space-y-2">
        <Skeleton className="rounded-4 h-5 w-1/4" />
        <Skeleton className="rounded-4 h-[730px] w-full" />
      </div>
    </div>
  );
};

SettingsLayoutWrapper(InvoicePrintSettingsPage);
export default InvoicePrintSettingsPage;
