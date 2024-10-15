import React from "react";
import { ChevronDown, ImportIcon, PlusIcon } from "@/components/icons";
import { Button, ButtonLink } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";

export function AddItemBtnGroup() {
  const isPermissionCreateItem = useStaffPermissionCheck("create_item");
  if (!isPermissionCreateItem) return;
  return (
    <div className="flex ml-auto">
      <ButtonLink
        href="/inventory/add"
        size="2"
        className="rounded-tr-none rounded-br-none"
        iconStart={PlusIcon}
      >
        Add Item
      </ButtonLink>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <IconButton
            size="2"
            label="Import Parties"
            className="rounded-tl-none rounded-bl-none bg-fill-primary-hover"
          >
            <ChevronDown />
          </IconButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <Link href="/import-data/items">
            <DropdownMenuItem>
              <DropdownMenuIcon>
                <ImportIcon />
              </DropdownMenuIcon>
              Import Items
            </DropdownMenuItem>
          </Link>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
