"use client";
import { ManagePartiesSections } from "@/components/settings/parties/manage-parties-sections";
import { HeadingLg } from "@/components/ui/typography";
import React from "react";

const PartiesFeaturesPage = () => {
  return (
    <div className="px-8 bg-secondary min-h-full">
      <HeadingLg className="py-6">Parties Settings</HeadingLg>
      <ManagePartiesSections />
    </div>
  );
};

export default PartiesFeaturesPage;
