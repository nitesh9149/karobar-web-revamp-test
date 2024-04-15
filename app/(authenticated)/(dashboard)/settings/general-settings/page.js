import React from "react";
import { Page, PageHeader } from "@/components/ui/page";
import { GeneralSettingsSection } from "@/components/settings/general-settings/general-settings-section";

const GeneralSetingsPage = () => {
  return (
    <Page className="px-8 space-y-6">
      <PageHeader title="General Settings" />
      <GeneralSettingsSection />
    </Page>
  );
};

export default GeneralSetingsPage;
