import { MyAccountForm } from "@/components/settings/my-account/my-account-form";
import { SocialAccounts } from "@/components/settings/my-account/social-accounts";
import { Page, PageHeader } from "@/components/ui/page";
import React from "react";

export const metadata = {
  title: "My Account",
};

const MyAccountPage = () => {
  return (
    <Page className="w-full bg-secondary px-8 space-y-6">
      <PageHeader title="My Account" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <MyAccountForm />
        <SocialAccounts />
      </div>
    </Page>
  );
};

export default MyAccountPage;
