import { ManagePartiesSections } from "@/components/settings/parties/manage-parties-sections";
import { Page, PageHeader } from "@/components/ui/page";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import React from "react";

const PartiesFeaturesPage = () => {
  return (
    <Page className="h-full px-8  space-y-6">
      <PageHeader title="Parties Settings" />
      <ManagePartiesSections />
    </Page>
  );
};

SettingsLayoutWrapper(PartiesFeaturesPage);
export default PartiesFeaturesPage;
