import { NextSeo } from "next-seo";
import { Page, PageHeader } from "@/components/ui/page";
import { GeneralSettingsSection } from "@/components/settings/general-settings/general-settings-section";
import { SettingsLayoutWrapper } from "@/layouts/settings";

const GeneralSettingsPage = () => {
  return (
    <>
      <NextSeo title="General Setting's" />
      <Page className="px-8 space-y-6">
        <PageHeader title="General Settings" />
        <GeneralSettingsSection />
      </Page>
    </>
  );
};

SettingsLayoutWrapper(GeneralSettingsPage);
export default GeneralSettingsPage;
