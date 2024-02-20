"use client";

import {
  AddStockIcon,
  EditIcon,
  ReduceStockIcon,
  TrashIcon,
} from "@/components/icons";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function StockActions({ children }) {
  return (
    <DropdownMenu>
      <Tooltip>
        <DropdownMenuTrigger asChild>
          <TooltipTrigger asChild>{children}</TooltipTrigger>
        </DropdownMenuTrigger>
        <TooltipContent title="More Action" />
      </Tooltip>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Adjust Stock</DropdownMenuLabel>
        <DropdownMenuGroup>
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
        </DropdownMenuGroup>

        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuItem>
            <DropdownMenuIcon>
              <EditIcon />
            </DropdownMenuIcon>
            Edit Item
          </DropdownMenuItem>
          <DropdownMenuItem intent="error">
            <DropdownMenuIcon>
              <TrashIcon />
            </DropdownMenuIcon>
            Delete Item
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
