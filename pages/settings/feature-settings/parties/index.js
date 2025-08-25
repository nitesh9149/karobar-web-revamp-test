import React, { Fragment } from "react";
import { Page, PageHeader } from "@/components/ui/page";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { ManagePartiesSections } from "@/features/parties/components/manage-parties-sections";

import { NextSeo } from "@/lib/next-seo";

const PartiesFeaturesPage = () => {
  return (
    <Fragment>
      <NextSeo title="partySettings" />
      <Page className="h-full px-8  space-y-6">
        <PageHeader title="partySettings" />
        <ManagePartiesSections />
      </Page>
    </Fragment>
  );
};

SettingsLayoutWrapper(PartiesFeaturesPage);
export default PartiesFeaturesPage;
