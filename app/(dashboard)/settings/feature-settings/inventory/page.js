import React from "react";
import {
  ManageInventorySections,
  OthersSection,
  PricingSection,
  TrackingSection,
} from "@/components/settings/inventory/manage-inventory-section";
import { Page, PageHeader } from "@/components/ui/page";

const InventoryFeaturesPage = () => {
  return (
    <Page className="bg-secondary px-8 max-w-[620px] space-y-6">
      <PageHeader title="Inventory Settings" />
      <div className="space-y-8">
        <ManageInventorySections />
        <PricingSection />
        <TrackingSection />
        <OthersSection />
      </div>
    </Page>
  );
};

export default InventoryFeaturesPage;
