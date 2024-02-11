import React from "react";
import { GeneralSettingsSection } from "@/components/settings/general-settings/general-settings-section";
import { Page, PageHeader } from "@/components/ui/page";

const GeneralSetingsPage = () => {
  return (
    <Page className="px-8 bg-secondary min-h-full space-y-6">
      <PageHeader title="General Settings" />
      <GeneralSettingsSection />
    </Page>
  );
};

export default GeneralSetingsPage;
