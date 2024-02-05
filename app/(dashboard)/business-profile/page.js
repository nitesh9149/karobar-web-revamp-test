import { BusinessProfileForm } from "@/components/settings/business-profile-form";
import React from "react";

const BusinessProfilePage = () => {
  return (
    <div className="h-[calc(100dvh-4rem)] overflow-y-auto">
      <BusinessProfileForm />
    </div>
  );
};

export default BusinessProfilePage;
