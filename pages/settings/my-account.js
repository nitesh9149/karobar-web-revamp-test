import { MyAccountForm } from "@/features/user/components/my-account";
// import { SocialAccounts } from "@/features/user/components/social-accounts";
import { Page, PageHeader } from "@/components/ui/page";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { NextSeo } from "next-seo";
import { Fragment } from "react";
import { useTranslation } from "next-i18next";

const MyAccountPage = () => {
  const { t } = useTranslation();
  return (
    <Fragment>
      <NextSeo title={t("myAccount")} />
      <Page className="px-8 space-y-6">
        <PageHeader title={t("myAccount")} />
        <div className="space-y-6 max-w-[620px]">
          <MyAccountForm />
          {/* <SocialAccounts /> */}
        </div>
      </Page>
    </Fragment>
  );
};

SettingsLayoutWrapper(MyAccountPage);
export default MyAccountPage;
