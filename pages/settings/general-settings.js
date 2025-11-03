import { Page, PageHeader } from "@/components/ui/page";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { GeneralSettingsSection } from "@/features/user/components/general-settings-section";

import { NextSeo } from "@/lib/next-seo";

const GeneralSettingsPage = () => {
  return (
    <>
      <NextSeo title="generalSettings" />
      <Page className="px-8 space-y-6">
        <PageHeader title="generalSettings" />
        <GeneralSettingsSection />
      </Page>
    </>
  );
};

SettingsLayoutWrapper(GeneralSettingsPage);
export default GeneralSettingsPage;
