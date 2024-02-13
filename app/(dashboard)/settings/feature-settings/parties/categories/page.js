import { PartiesCategories } from "@/components/settings/parties/parties-categories";
import { Page } from "@/components/ui/page";
import React from "react";

const PartiesCategoriesPage = () => {
  return (
    <Page className="px-8 bg-secondary min-h-full">
      <PartiesCategories />
    </Page>
  );
};

export default PartiesCategoriesPage;
