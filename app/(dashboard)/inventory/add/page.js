import { SettingsIcon } from "@/components/icons";
import { AddItemSection } from "@/components/inventory/add-item/add-item-section";
import { GoBackButton } from "@/components/ui/go-back-button";
import { IconButton } from "@/components/ui/icon-button";
import { Page } from "@/components/ui/page";
import { BodyMd, HeadingXl } from "@/components/ui/typography";
import React from "react";

const AddItemPage = () => {
  return (
    <Page className="md:py-6 max-w-[500px] m-auto">
      <div className="flex items-center justify-between pb-9">
        <GoBackButton />
        <IconButton
          label="Go to Settings Page"
          href="/settings/feature-settings/inventory"
          size="2"
          intent="neutralOutline"
        >
          <SettingsIcon />
        </IconButton>
      </div>
      <AddItemSection />
    </Page>
  );
};

export default AddItemPage;
