import React from "react";
import { ManageAccountLayoutWrapper } from "@/layouts/manage-account";
import { useRouter } from "next/router";
import { AccountDetailInfoWithActions } from "@/features/payment-accounts/components/account-detail-info-with-actions";
import { Transactions } from "@/features/payment-accounts/components/transactions";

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
