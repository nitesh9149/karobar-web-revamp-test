import { PrefixTable } from "@/components/settings/transactions/prefix-table";
import { Page } from "@/components/ui/page";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { NextSeo } from "@/lib/next-seo";
import { useRouter } from "next/router";
import React from "react";

export const PREFIX_TYPE_TITLE_TRANS_KEY = {
  sale: "salesPrefix",
  "sale-return": "salesReturnPrefix",
  "payment-in": "paymentInPrefix",
  estimate: "quotationPrefix",
  "sales-order": "salesOrderPrefix",
  "purchase-order": "purchaseOrderPrefix",
  "delivery-note": "deliveryNotePrefix",
};

const ManagePrefixPage = () => {
  const router = useRouter();
  const type = router.query.type;

  return (
    <>
      <NextSeo title={PREFIX_TYPE_TITLE_TRANS_KEY[type]} />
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
