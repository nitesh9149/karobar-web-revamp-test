import React, { Fragment } from "react";
import { Page, PageHeader } from "@/components/ui/page";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { BusinessProfileForm } from "@/features/business/components/business-profile-form";
import { useBusinessStore } from "@/stores/business";
import { DangerZoneSection } from "@/features/business/danger-zone-section";
import { PersonalProfileForm } from "@/features/business/components/personal-profile-form";
import { NextSeo } from "@/lib/next-seo";

const BusinessProfilePage = () => {
  const isPersonalFinance = useBusinessStore(
    (state) => state.business.isPersonalFinance,
  );

  return (
    <Fragment>
      <NextSeo
        title={isPersonalFinance ? "personalProfile" : "businessProfile"}
      />
      <Page className="space-y-6">
        <PageHeader
          title={isPersonalFinance ? "personalProfile" : "businessProfile"}
        />
        <div className="space-y-6 md:max-w-[620px]">
          {isPersonalFinance ? (
            <Fragment>
              <PersonalProfileForm />
              <DangerZoneSection />
            </Fragment>
          ) : (
            <BusinessProfileForm />
          )}
        </div>
      </Page>
    </Fragment>
  );
};

SettingsLayoutWrapper(BusinessProfilePage);
export default BusinessProfilePage;
