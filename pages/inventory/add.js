import { SettingsIcon } from "@/components/icons";
import { AddItemForm } from "@/components/inventory/add-item/add-item-form";
import { GoBackButton } from "@/components/ui/go-back-button";
import { IconButton } from "@/components/ui/icon-button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { HeadingLg } from "@/components/ui/typography";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import {
  useAllInventoryCategories,
  useAllInventoryUnits,
  useInventoryItemDetail,
} from "@/query-mutations/inventory";
import { useBusinessStore } from "@/stores/business";
import { NextSeo } from "next-seo";
import { useRouter } from "next/router";
import React from "react";
import { useShallow } from "zustand/react/shallow";

//convert to label, value format
const transformTaxOptions = (data) => {
  if (!data || Object.keys(data).length === 0) return []; // Handle empty data case

  return data.map((obj) => {
    // Each object should have only one key-value pair
    const [key] = Object.keys(obj);
    const value = obj[key];

    return {
      label: value,
      value: key,
    };
  });
};

const AddInventoryItemPage = () => {
  const router = useRouter();
  const itemId = router?.query?.id;
  const categoryId = router?.query?.category;
  const { data: itemDetail, isLoading } = useInventoryItemDetail(itemId, {
    enabled: !!itemId,
  });

  const { inventorySettings, taxRate } = useBusinessStore(
    useShallow((state) => ({
      inventorySettings: state.settings.inventorySettings,
      taxRate: state.taxRate,
    }))
  );

  const { data: units, isLoading: isUnitsLoading } = useAllInventoryUnits();
  const { data: categories, loading: isCategoriesLoading } =
    useAllInventoryCategories();

  const isPermissionEditItemSettings =
    useStaffPermissionCheck("edit_item_settings");

  //when add mode, general is selected by default
  const selectedCategory = categories?.find((category) => {
    if (categoryId) {
      return category.idx === categoryId;
    } else if (itemDetail) {
      return category.idx === itemDetail.category;
    } else {
      return (
        category?.name?.toLowerCase().trim().split(" ").join("") === "general"
      );
    }
  });

  return (
    <>
      <NextSeo title={`${itemId ? "Update" : "Add"} Item`} />
      <div className="max-w-[600px] m-auto py-4 md:py-6">
        <div className="flex items-center justify-between pb-6">
          <div className="flex items-center gap-1">
            <GoBackButton />
            <HeadingLg>{itemId ? "Edit" : "Add New"} Item</HeadingLg>
          </div>
          {isPermissionEditItemSettings && (
            <Tooltip>
              <TooltipTrigger asChild>
                <IconButton
                  intent="neutralOutline"
                  href="/settings/feature-settings/inventory"
                  label="Go to Inventory Settings"
                  size="2"
                >
                  <SettingsIcon />
                </IconButton>
              </TooltipTrigger>
              <TooltipContent title="Inventory Settings" />
            </Tooltip>
          )}
        </div>
        {isLoading || isUnitsLoading || isCategoriesLoading ? (
          <AddItemSkeleton />
        ) : (
          <AddItemForm
            isEditMode={!!itemId}
            initialvalues={itemDetail}
            settings={inventorySettings}
            units={units}
            selectedCategory={selectedCategory}
            taxOptions={transformTaxOptions(taxRate)}
          />
        )}
      </div>
    </>
  );
};

const InputSkeleton = () => {
  return (
    <div className="space-y-1 w-full">
      <Skeleton className="rounded-4 h-5 w-1/3" />
      <Skeleton className="rounded-4 h-11 w-full" />
    </div>
  );
};

const AddItemSkeleton = () => {
  return (
    <div className="space-y-8 w-full lg:max-w-[620px]">
      <div className="space-y-6">
        <InputSkeleton />
        <div className="flex flex-row w-full gap-6">
          <InputSkeleton />
          <InputSkeleton />
        </div>
      </div>
      <div className="space-y-6">
        <Skeleton className="w-full rounded-full h-9" />
        <InputSkeleton />
        <InputSkeleton />
        <InputSkeleton />
      </div>
      <div className="space-y-6">
        <div className="border border-border"></div>
        <div className="flex justify-end gap-4">
          <Skeleton className="w-1/4 h-10 rounded-lg" />
          <Skeleton className="w-1/4 h-10 rounded-lg" />
        </div>
      </div>
    </div>
  );
};

export default AddInventoryItemPage;
DashboardLayoutWrapper(AddInventoryItemPage);
