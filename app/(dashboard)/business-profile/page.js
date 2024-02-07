import React from "react";
import { BusinessProfileForm } from "@/components/settings/business-profile-form";
import { HeadingLg } from "@/components/ui/typography";

const BusinessProfilePage = () => {
  return (
    <div className="w-full px-8">
      <header className="py-6">
        <HeadingLg>Business Profile</HeadingLg>
      </header>
      <BusinessProfileForm />
    </div>
  );
};

export default BusinessProfilePage;
