import { NextSeo } from "next-seo";
import { Page, PageHeader } from "@/components/ui/page";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { GeneralSettingsSection } from "@/features/user/components/general-settings-section";
import { useTranslation } from "next-i18next";

const GeneralSettingsPage = () => {
  const { t } = useTranslation();
  return (
    <>
      <NextSeo title={t("generalSettings")} />
      <Page className="px-8 space-y-6">
        <PageHeader title={t("generalSettings")} />
        <GeneralSettingsSection />
      </Page>
    </>
  );
};

SettingsLayoutWrapper(GeneralSettingsPage);
export default GeneralSettingsPage;
