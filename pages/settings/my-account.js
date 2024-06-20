import {
  MyAccount,
  MyAccountForm,
} from "@/components/settings/my-account/my-account";
import { SocialAccounts } from "@/components/settings/my-account/social-accounts";
import { Page, PageHeader } from "@/components/ui/page";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { NextSeo } from "next-seo";
import { Fragment } from "react";

const MyAccountPage = () => {
  return (
    <Fragment>
      <NextSeo title="My Account" />
      <Page className="px-8 space-y-6">
        <PageHeader title="My Account" />
        <div className="space-y-6 max-w-[620px]">
          <MyAccountForm />
          <SocialAccounts />
        </div>
      </Page>
    </Fragment>
  );
};

SettingsLayoutWrapper(MyAccountPage);
export default MyAccountPage;
