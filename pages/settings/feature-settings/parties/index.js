import React, { Fragment } from "react";
import { Page, PageHeader } from "@/components/ui/page";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { NextSeo } from "next-seo";
import { ManagePartiesSections } from "@/features/parties/components/manage-parties-sections";
import { useTranslation } from "next-i18next";

const PartiesFeaturesPage = () => {
  const { t } = useTranslation();
  return (
    <Fragment>
      <NextSeo title={t("partySettings")} />
      <Page className="h-full px-8  space-y-6">
        <PageHeader title={t("partySettings")} />
        <ManagePartiesSections />
      </Page>
    </Fragment>
  );
};

SettingsLayoutWrapper(PartiesFeaturesPage);
export default PartiesFeaturesPage;
