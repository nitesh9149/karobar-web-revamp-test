import { MyAccountForm } from "@/features/user/components/my-account";
import { Page, PageHeader } from "@/components/ui/page";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { Fragment } from "react";
import { NextSeo } from "@/lib/next-seo";
import { SocialAccounts } from "@/features/user/components/social-accounts";

const MyAccountPage = () => {
  return (
    <Fragment>
      <NextSeo title="myAccount" />
      <Page className="px-8 space-y-6">
        <PageHeader title="myAccount" />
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
