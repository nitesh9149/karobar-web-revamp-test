import React from "react";
import { HeadingLg } from "@/components/ui/typography";
import { GeneralSettingsSection } from "@/components/settings/general-settings/general-settings-section";

const GeneralSetingsPage = () => {
  return (
    <div className="w-full min-h-full px-8 pb-8 bg-secondary">
      <HeadingLg className="py-6">General Settings</HeadingLg>
      <GeneralSettingsSection />
    </div>
  );
};

export default GeneralSetingsPage;
