import { SettingsIcon } from "@/components/icons";
import { AddItemForm } from "@/components/inventory/add-item/add-item-form";
import { AddItemSection } from "@/components/inventory/add-item/add-item-section";
import { GoBackButton } from "@/components/ui/go-back-button";
import { IconButton } from "@/components/ui/icon-button";
import { Page } from "@/components/ui/page";
import { HeadingLg } from "@/components/ui/typography";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useInventoryItemDetail } from "@/query-mutations/inventory";
import { useInventorySettings } from "@/query-mutations/inventory-settings";
import { useRouter } from "next/router";
import React from "react";

const AddInventoryItemPage = () => {
  const router = useRouter();
  const itemId = router?.query?.id;
  const { data: itemDetail, isLoading } = useInventoryItemDetail(itemId, {
    enabled: !!itemId,
  });
  const { data: settings, isLoading: isSettingsLoading } =
    useInventorySettings();
  return (
    <Page className="md:py-6 max-w-[600px] m-auto">
      <div className="flex items-center justify-between pb-9">
        <div className="flex items-center gap-1">
          <GoBackButton />
          <HeadingLg>{itemId ? "Edit" : "Add New"} Item</HeadingLg>
        </div>
        <IconButton
          label="Go to Inventory Settings"
          href="/settings/feature-settings/inventory"
          size="2"
          intent="neutralOutline"
        >
          <SettingsIcon />
        </IconButton>
      </div>
      {isLoading || isSettingsLoading ? (
        <span>loading....</span>
      ) : (
        <AddItemForm
          isEditMode={!!itemId}
          initialvalues={itemDetail}
          settings={settings}
        />
      )}
    </Page>
  );
};
export default AddInventoryItemPage;
DashboardLayoutWrapper(AddInventoryItemPage);
