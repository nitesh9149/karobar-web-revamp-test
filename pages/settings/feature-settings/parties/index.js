import React, { Fragment } from "react";
import { Page, PageHeader } from "@/components/ui/page";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { NextSeo } from "next-seo";
import { ManagePartiesSections } from "@/features/parties/components/manage-parties-sections";

const PartiesFeaturesPage = () => {
  return (
    <Fragment>
      <NextSeo title="Party Setting's" />
      <Page className="h-full px-8  space-y-6">
        <PageHeader title="Parties Settings" />
        <ManagePartiesSections />
      </Page>
    </Fragment>
  );
};

SettingsLayoutWrapper(PartiesFeaturesPage);
export default PartiesFeaturesPage;
