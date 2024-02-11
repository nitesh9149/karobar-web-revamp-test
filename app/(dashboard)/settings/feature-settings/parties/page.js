"use client";
import { ManagePartiesSections } from "@/components/settings/parties/manage-parties-sections";
import { Page, PageHeader } from "@/components/ui/page";
import React from "react";

const PartiesFeaturesPage = () => {
  return (
    <Page className="px-8 space-y-6 bg-secondary min-h-full">
      <PageHeader title="Parties Settings" />
      <ManagePartiesSections />
    </Page>
  );
};

export default PartiesFeaturesPage;
