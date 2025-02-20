import React from "react";
import { ImportIcon, PlusIcon, SettingsIcon } from "@/components/icons";
import { ButtonLink } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { PageActions } from "@/components/ui/page";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { useTranslation } from "next-i18next";

export function ItemListPageAction() {
  const { t } = useTranslation();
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
              <IconButton
                size="2"
                intent="neutralOutline"
                href="/settings/feature-settings/inventory"
                label={t("Go to Inventory Settings")}
              >
                <SettingsIcon />
              </IconButton>
            </TooltipTrigger>
            <TooltipContent title={t("inventorySettings")} />
          </Tooltip>
        )}
        {isPermissionImportBulk && (
          <ButtonLink
            size="2"
            intent="outline"
            href="/import-data/items"
            iconStart={ImportIcon}
          >
            {t("importItems")}
          </ButtonLink>
        )}
        {isPermissionCreateItem && (
          <ButtonLink size="2" href="/inventory/add" iconStart={PlusIcon}>
            {t("addNewItem")}
          </ButtonLink>
        )}
      </PageActions>
    </>
  );
}
