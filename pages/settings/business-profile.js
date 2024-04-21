import React from "react";
import { BusinessProfileForm } from "@/components/settings/business-profile-form";
import { Page, PageHeader } from "@/components/ui/page";
import { SettingsLayoutWrapper } from "@/layouts/settings";

const BusinessProfilePage = () => {
  return (
    <Page className="px-8 space-y-6">
      <PageHeader title="Business Profile" />
      <BusinessProfileForm />
    </Page>
  );
};

SettingsLayoutWrapper(BusinessProfilePage);
export default BusinessProfilePage;
