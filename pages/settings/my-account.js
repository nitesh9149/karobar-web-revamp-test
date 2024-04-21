import { MyAccount } from "@/components/settings/my-account/my-account";
import { SocialAccounts } from "@/components/settings/my-account/social-accounts";
import { Page, PageHeader } from "@/components/ui/page";
import { SettingsLayoutWrapper } from "@/layouts/settings";

const MyAccountPage = () => {
  return (
    <Page className="px-8 space-y-6">
      <PageHeader title="My Account" />
      <div className="space-y-6 max-w-[620px]">
        <MyAccount />
        <SocialAccounts />
      </div>
    </Page>
  );
};

SettingsLayoutWrapper(MyAccountPage);
export default MyAccountPage;
