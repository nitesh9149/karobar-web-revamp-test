import { PartiesCategories } from "@/components/settings/parties/parties-categories";
import { Page } from "@/components/ui/page";
import React from "react";

const PartiesCategoriesPage = () => {
  return (
    <Page className="px-8 max-w-[620px]">
      <PartiesCategories />
    </Page>
  );
};

export default PartiesCategoriesPage;
