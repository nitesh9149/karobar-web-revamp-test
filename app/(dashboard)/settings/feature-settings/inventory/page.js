import {
  ManageInventorySections,
  OthersSection,
  PricingSection,
  TrackingSection,
} from "@/components/settings/inventory/manage-inventory-section";
import { Page, PageHeader } from "@/components/ui/page";
import React from "react";

const InventoryFeaturesPage = () => {
  return (
    <Page className="px-8 bg-secondary space-y-6">
      <PageHeader title="Inventory Settings" />
      <div className="lg:max-w-[620px] space-y-8">
        <ManageInventorySections />
        <PricingSection />
        <TrackingSection />
        <OthersSection />
      </div>
    </Page>
  );
};

export default InventoryFeaturesPage;
