import React from "react";
import { BusinessProfileForm } from "@/components/settings/business-profile-form";
import { Page, PageHeader } from "@/components/ui/page";

const BusinessProfilePage = () => {
  return (
    <Page className="px-8 min-h-full bg-secondary space-y-6">
      <PageHeader title="Business Profile" />
      <BusinessProfileForm />
    </Page>
  );
};

export default BusinessProfilePage;
