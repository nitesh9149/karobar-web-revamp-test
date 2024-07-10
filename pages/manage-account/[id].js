import React from "react";
import { ManageAccountLayoutWrapper } from "@/layouts/manage-account";
import { Transactions } from "@/components/manage-account/transactions";
import { AccountDetailInfoWithActions } from "@/components/manage-account/account-detail-info-with-actions";
import { useRouter } from "next/router";

export default function AccountTypePage() {
  const router = useRouter();
  const accountId = router.query.id;
  return (
    <section key={accountId} className="p-6 bg-background">
      <AccountDetailInfoWithActions />
      <div className="border border-border my-8" />
      <Transactions />
    </section>
  );
}

ManageAccountLayoutWrapper(AccountTypePage);
