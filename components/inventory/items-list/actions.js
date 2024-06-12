"use client";

import { ImportIcon, PlusIcon, SettingsIcon } from "@/components/icons";
import { ButtonLink } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { PageActions } from "@/components/ui/page";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import React from "react";

export function ItemListPageAction() {
  return (
    <>
      <PageActions>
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
          <TooltipContent title="Inventory Setting's" />
        </Tooltip>
        <ButtonLink
          intent="outline"
          href="/import-data/items"
          size="2"
          iconStart={ImportIcon}
        >
          Import Items
        </ButtonLink>
        <ButtonLink size="2" href="/inventory/add" iconStart={PlusIcon}>
          Add New Item
        </ButtonLink>
      </PageActions>
    </>
  );
}
