import React, { Fragment } from "react";
import { BusinessProfileForm } from "@/components/settings/business-profile-form";
import { Page, PageHeader } from "@/components/ui/page";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { useBusinessDetail } from "@/query-mutations/business";
import { useBusiness } from "@/context/business";
import { NextSeo } from "next-seo";

const BusinessProfilePage = () => {
  const { business } = useBusiness();
  const { data, isLoading } = useBusinessDetail();

  return (
    <Fragment>
      <NextSeo title="Business Profile" />
      <Page className="space-y-6">
        <PageHeader title="Business Profile" />
        {!isLoading && (
          <BusinessProfileForm
            businessDetail={data}
            key={business.business.idx}
          />
        )}
      </Page>
    </Fragment>
  );
};

SettingsLayoutWrapper(BusinessProfilePage);
export default BusinessProfilePage;
