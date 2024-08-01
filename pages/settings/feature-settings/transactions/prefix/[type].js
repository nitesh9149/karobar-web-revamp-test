import { AddPrefixDialog } from "@/components/settings/transactions/prefix-form";
import { PrefixTable } from "@/components/settings/transactions/prefix-table";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { NextSeo } from "next-seo";
import { useRouter } from "next/router";
import React from "react";

const PREFIX_TYPE_TITLE = {
  sale: "Sales",
  "sale-return": "Sales Return",
  "payment-in": "Payment In",
  quotation: "Quotation",
};

const ManagePrefixPage = () => {
  const router = useRouter();
  const type = router.query.type;

  return (
    <>
      <NextSeo title={`${PREFIX_TYPE_TITLE[type]} prefix`} />
      <Page className="h-full">
        <div className="max-w-[620px] h-full">
          <PageHeader back title={`${PREFIX_TYPE_TITLE[type]} Prefixes`}>
            <PageActions>
              <AddPrefixDialog />
            </PageActions>
          </PageHeader>
          <PrefixTable />
        </div>
      </Page>
    </>
  );
};

SettingsLayoutWrapper(ManagePrefixPage);
export default ManagePrefixPage;
