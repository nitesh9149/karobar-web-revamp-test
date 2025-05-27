"use client";

import { ImportIcon, PlusIcon, SettingsIcon } from "@/components/icons";
import { ButtonLink } from "@/components/ui/button";
import { IconButtonLink } from "@/components/ui/icon-button";
import { PageActions } from "@/components/ui/page";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import React from "react";

export function ItemListPageAction() {
  const isPermissionCreateItem = useStaffPermissionCheck("create_item");
  const isPermissionImportBulk = useStaffPermissionCheck("import_bulk");
  const isPermissionEditItemSettings =
    useStaffPermissionCheck("edit_item_settings");
  return (
    <>
      <PageActions>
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
            <TooltipContent title="Inventory Settings" />
          </Tooltip>
        )}
        {isPermissionImportBulk && (
          <ButtonLink
            intent="outline"
            href="/import-data/items"
            size="2"
            iconStart={ImportIcon}
          >
            Import Items
          </ButtonLink>
        )}
        {isPermissionCreateItem && (
          <ButtonLink size="2" href="/inventory/add" iconStart={PlusIcon}>
            Add New Item
          </ButtonLink>
        )}
      </PageActions>
    </>
  );
}
