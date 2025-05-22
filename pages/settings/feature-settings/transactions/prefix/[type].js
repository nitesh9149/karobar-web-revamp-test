import { PrefixTable } from "@/components/settings/transactions/prefix-table";
import { Page } from "@/components/ui/page";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { NextSeo } from "@/lib/next-seo";
import { useRouter } from "next/router";
import React from "react";

export const PREFIX_TYPE_TITLE = {
  sale: "Sales",
  "sale-return": "Sales Return",
  "payment-in": "Payment In",
  estimate: "Quotation",
};

const ManagePrefixPage = () => {
  const router = useRouter();
  const type = router.query.type;

  return (
    <>
      <NextSeo title={`${PREFIX_TYPE_TITLE[type]} prefix`} />
      <Page className="h-full">
        <div className="max-w-[620px] h-full">
          <PrefixTable type={type} />
        </div>
      </Page>
    </>
  );
};

SettingsLayoutWrapper(ManagePrefixPage);
export default ManagePrefixPage;
