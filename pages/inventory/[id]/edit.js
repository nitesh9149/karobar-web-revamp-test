import { SettingsIcon } from "@/components/icons";
import { AddItemForm } from "@/components/inventory/add-item/add-item-form";
import { GoBackButton } from "@/components/ui/go-back-button";
import { IconButtonLink } from "@/components/ui/icon-button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { HeadingLg } from "@/components/ui/typography";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import {
  useAllInventoryCategories,
  useAllInventoryUnits,
  useInventoryItemDetail,
} from "@/query-mutations/inventory";
import { useBusinessStore } from "@/stores/business";
import { useRouter } from "next/router";
import React from "react";
import { useShallow } from "zustand/react/shallow";
import { InventoryFormSkeleton } from "../add";
import { transformTaxOptions } from "@/utils";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { NextSeo } from "@/lib/next-seo";
import { useTranslation } from "@/lib/next-i18next";

const EditInventoryItemPage = () => {
  const router = useRouter();
  const { t } = useTranslation();
  const itemId = router?.query?.id;
  const { data: itemDetail, isLoading } = useInventoryItemDetail(itemId, {
    enabled: !!itemId,
  });

  const { inventorySettings, taxRate } = useBusinessStore(
    useShallow((state) => ({
      inventorySettings: state.settings.inventorySettings,
      taxRate: state.settings?.taxRate,
    })),
  );

  const { data: units, isLoading: isUnitsLoading } = useAllInventoryUnits();
  const { data: categories, loading: isCategoriesLoading } =
    useAllInventoryCategories();

  const selectedCategory = categories?.find(
    (category) => category.idx === itemDetail?.category,
  );

  const isPermissionEditItemSettings =
    useStaffPermissionCheck("edit_item_settings");

  return (
    <>
      <NextSeo title="editItem" />
      <div className="max-w-[600px] m-auto py-4 md:py-6">
        <div className="flex items-center justify-between pb-6">
          <div className="flex items-center gap-1">
            <GoBackButton />
            <HeadingLg>{t("editItem")}</HeadingLg>
          </div>
          {isPermissionEditItemSettings && (
            <Tooltip>
              <TooltipTrigger asChild>
                <IconButtonLink
                  intent="neutralOutline"
                  href="/settings/feature-settings/inventory"
                  label="Go to Inventory Settings"
                  size="2"
                >
                  <SettingsIcon />
                </IconButtonLink>
              </TooltipTrigger>
              <TooltipContent title="inventorySettings" />
            </Tooltip>
          )}
        </div>
        {isLoading || isUnitsLoading || isCategoriesLoading ? (
          <InventoryFormSkeleton />
        ) : (
          <AddItemForm
            isEditMode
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

export default EditInventoryItemPage;
DashboardLayoutWrapper(EditInventoryItemPage);
