import { MyAccountForm } from "@/components/settings/my-account/my-account-form";
import { SocialAccounts } from "@/components/settings/my-account/social-accconts";
import { Page, PageHeader } from "@/components/ui/page";
import React from "react";

const MyAccountPage = () => {
  return (
    <Page className="w-full bg-secondary min-h-full px-8 space-y-6">
      <PageHeader title="My Account" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
        <MyAccountForm />
        <SocialAccounts />
      </div>
    </Page>
  );
};

export default MyAccountPage;
