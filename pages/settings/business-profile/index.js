import { NextSeo } from "next-seo";
import React, { Fragment } from "react";
import { Page, PageHeader } from "@/components/ui/page";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { BusinessProfileForm } from "@/features/business/components/business-profile-form";
import { useTranslation } from "next-i18next";

const BusinessProfilePage = () => {
  const { t } = useTranslation();
  return (
    <Fragment>
      <NextSeo title={t("businessProfile")} />
      <Page className="space-y-6">
        <PageHeader title={t("businessProfile")} />
        <div className="md:max-w-[620px] ">
          <BusinessProfileForm />
        </div>
      </Page>
    </Fragment>
  );
};

SettingsLayoutWrapper(BusinessProfilePage);
export default BusinessProfilePage;
