"use client";

import {
  AddStockIcon,
  ChevronDown,
  EditIcon,
  ReduceStockIcon,
  ShareIcon,
  TrashIcon,
  VerticalDotIcon,
} from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";

export function AdjustStockDropdown() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button iconEnd={ChevronDown} intent="outline" size="2">
          Adjust Stock
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem>
          <DropdownMenuIcon>
            <AddStockIcon />
          </DropdownMenuIcon>
          Add Stock
        </DropdownMenuItem>
        <DropdownMenuItem intent="secondary">
          <DropdownMenuIcon>
            <ReduceStockIcon />
          </DropdownMenuIcon>
          Reduce Stock
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function AdditionalOption() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconButton intent="neutralOutline">
          <VerticalDotIcon />
        </IconButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem>
          <DropdownMenuIcon>
            <EditIcon />
          </DropdownMenuIcon>
          Edit Item
        </DropdownMenuItem>
        <DropdownMenuItem>
          <DropdownMenuIcon>
            <ShareIcon />
          </DropdownMenuIcon>
          Share Item
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem intent="error">
          <DropdownMenuIcon>
            <TrashIcon />
          </DropdownMenuIcon>
          Delete Item
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
