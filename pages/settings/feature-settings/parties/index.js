import React from "react";
import {
  ManagePartiesSectionSkeleton,
  ManagePartiesSections,
} from "@/components/settings/parties/manage-parties-sections";
import { Page, PageHeader } from "@/components/ui/page";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { usePartySettings } from "@/query-mutations/parties";

const PartiesFeaturesPage = () => {
  const { data: partySettings, isLoading } = usePartySettings();
  return (
    <Page className="h-full px-8  space-y-6">
      <PageHeader title="Parties Settings" />
      {isLoading ? (
        <ManagePartiesSectionSkeleton></ManagePartiesSectionSkeleton>
      ) : (
        <ManagePartiesSections
          uploadPartyImage={partySettings.upload_party_image}
          partyCategory={partySettings?.party_category}
        />
      )}
    </Page>
  );
};

SettingsLayoutWrapper(PartiesFeaturesPage);
export default PartiesFeaturesPage;
