import { ManagePartiesSections } from "@/components/settings/parties/manage-parties-sections";
import { Page, PageHeader } from "@/components/ui/page";
import React from "react";

const PartiesFeaturesPage = () => {
  return (
    <Page className="h-full px-8 bg-secondary space-y-6">
      <PageHeader title="Parties Settings" />
      <ManagePartiesSections />
    </Page>
  );
};

export default PartiesFeaturesPage;
