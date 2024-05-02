import React from "react";
import { BusinessProfileForm } from "@/components/settings/business-profile-form";
import { Page, PageHeader } from "@/components/ui/page";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { useBusinessDetail } from "@/query-mutations/business";
import { useBusiness } from "@/context/business";

const BusinessProfilePage = () => {
  const { business } = useBusiness();
  const { data, isLoading } = useBusinessDetail();

  return (
    <Page className="space-y-6">
      <PageHeader title="Business Profile" />
      {!isLoading && (
        <BusinessProfileForm
          businessDetail={data}
          key={business.business.idx}
        />
      )}
    </Page>
  );
};

SettingsLayoutWrapper(BusinessProfilePage);
export default BusinessProfilePage;
