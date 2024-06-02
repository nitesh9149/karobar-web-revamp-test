import React from "react";
import { ManageAccountLayoutWrapper } from "@/layouts/manage-account";
import { Transactions } from "@/components/manage-account/transactions";
import { AccountDetailInfoWithActions } from "@/components/manage-account/account-detail-info-with-actions";

export default function AccountTypePage() {
  return (
    <section className="p-6 bg-background">
      <AccountDetailInfoWithActions />
      <div className="border border-border my-8" />
      <Transactions />
    </section>
  );
}

ManageAccountLayoutWrapper(AccountTypePage);
