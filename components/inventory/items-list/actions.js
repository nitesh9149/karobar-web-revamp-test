"use client";

import {
  ImportIcon,
  PlusIcon,
  SettingsIcon,
  VerticalDotIcon,
} from "@/components/icons";
import { Button, ButtonLink } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { PageActions } from "@/components/ui/page";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useMediaQueryCallback } from "@/hooks/use-media";
import Link from "next/link";
import React, { useCallback, useState } from "react";

export function ItemListPageAction() {
  const [mobileActionOpen, setMobileActionOpen] = useState(false);
  const closeMobileActionMenu = useCallback(
    () => setMobileActionOpen(false),
    []
  );

  useMediaQueryCallback("(min-width:768px)", closeMobileActionMenu);

  return (
    <>
      <PageActions className="md:hidden flex">
        <DropdownMenu
          open={mobileActionOpen}
          onOpenChange={setMobileActionOpen}
        >
          <DropdownMenuTrigger asChild>
            <IconButton intent="neutralSoft" className="bg-transparent">
              <VerticalDotIcon />
            </IconButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuGroup>
              <DropdownMenuItem>
                <DropdownMenuIcon>
                  <SettingsIcon />
                </DropdownMenuIcon>
                Inventory Setting
              </DropdownMenuItem>
              <DropdownMenuItem>
                <DropdownMenuIcon>
                  <ImportIcon />
                </DropdownMenuIcon>
                Import Items
              </DropdownMenuItem>
              <DropdownMenuItem>
                <DropdownMenuIcon>
                  <PlusIcon />
                </DropdownMenuIcon>
                Add New Item
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </PageActions>

      <PageActions className="md:flex hidden">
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
