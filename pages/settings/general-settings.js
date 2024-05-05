import React, { Fragment } from "react";
import { Page, PageHeader } from "@/components/ui/page";
import { GeneralSettingsSection } from "@/components/settings/general-settings/general-settings-section";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { NextSeo } from "next-seo";
import { useRouter } from "next/router";

const GeneralSettingsPage = () => {
  const router = useRouter();
  console.log({ router });

  return (
    <Fragment>
      <NextSeo title="General Setting's" />
      <Page className="px-8 space-y-6">
        <PageHeader title="General Settings" />
        <GeneralSettingsSection />
      </Page>
    </Fragment>
  );
};

SettingsLayoutWrapper(GeneralSettingsPage);
export default GeneralSettingsPage;
