import React from "react";
import { ManageInventorySections } from "@/components/settings/inventory/manage-inventory-section";
import { Page, PageHeader } from "@/components/ui/page";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { Skeleton } from "@/components/ui/skeleton";
import { useInventorySettings } from "@/context/inventory-settings";

const InventoryFeaturesPage = () => {
  const { inventorySettings: settings } = useInventorySettings();
  console.log("sett", settings);
  return (
    <Page className="bg-secondary px-8 max-w-[620px] space-y-6">
      <PageHeader title="Inventory Settings" />
      <div className="space-y-8">
        <ManageInventorySections settings={settings} />
      </div>
    </Page>
  );
};

const InventorySectionSkeleton = () => {
  return (
    <div className="space-y-8 w-full lg:max-w-[620px]">
      <Skeleton className="rounded-4 h-20 w-full" />
      <div className="space-y-2">
        <Skeleton className="rounded-4 h-5 w-1/3" />
        <Skeleton className="rounded-4 h-[450px] w-full" />
      </div>
      <div className="space-y-2">
        <Skeleton className="rounded-4 h-5 w-1/4" />
        <Skeleton className="rounded-4 h-24 w-full" />
      </div>
    </div>
  );
};

SettingsLayoutWrapper(InventoryFeaturesPage);
export default InventoryFeaturesPage;
