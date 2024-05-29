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
import { useState } from "react";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import {
  StockDialogContent,
  StockForm,
} from "../item-detail/stock-form-dialog";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useDialogWithDropdown } from "@/hooks/use-dialog-with-dropdown";

export function StockActions({ children, item }) {
  const {
    dialogOpen,
    dropdownOpen,
    setDropdownOpen,
    handleDialogItemOpenChange,
  } = useDialogWithDropdown();
  const [openDeleteItem, setOpenDeleteItem] = useState(false);
  const [openReduceStock, setOpenReduceStock] = useState(false);
  const handleMenuItemSelect = (e) => e.preventDefault();
  console.log("ot", item);
  return (
    <>
      <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
        <Tooltip>
          <DropdownMenuTrigger asChild>
            <TooltipTrigger asChild>{children}</TooltipTrigger>
          </DropdownMenuTrigger>
          <TooltipContent title="More Action" />
        </Tooltip>

        <DropdownMenuContent hidden={dialogOpen} align="end">
          <DropdownMenuLabel>Adjust Stock</DropdownMenuLabel>
          <DropdownMenuGroup>
            <Dialog onOpenChange={handleDialogItemOpenChange}>
              <DialogTrigger asChild>
                <DropdownMenuItem onSelect={handleMenuItemSelect}>
                  <DropdownMenuIcon>
                    <AddStockIcon />
                  </DropdownMenuIcon>
                  Add Stock
                </DropdownMenuItem>
              </DialogTrigger>

              <StockDialogContent title="Add Stock">
                <StockForm type="add" item={item} />
              </StockDialogContent>
            </Dialog>

            <Dialog onOpenChange={handleDialogItemOpenChange}>
              <DialogTrigger asChild>
                <DropdownMenuItem
                  intent="secondary"
                  onSelect={handleMenuItemSelect}
                >
                  <DropdownMenuIcon>
                    <ReduceStockIcon />
                  </DropdownMenuIcon>
                  Reduce Stock
                </DropdownMenuItem>
              </DialogTrigger>

              <StockDialogContent title="Reduce Stock">
                <StockForm type="reduce" item={item} />
              </StockDialogContent>
            </Dialog>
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

            <AlertDialog onOpenChange={handleDialogItemOpenChange}>
              <AlertDialogTrigger asChild>
                <DropdownMenuItem
                  intent="error"
                  onSelect={handleMenuItemSelect}
                >
                  <DropdownMenuIcon>
                    <TrashIcon />
                  </DropdownMenuIcon>
                  Delete Item
                </DropdownMenuItem>
              </AlertDialogTrigger>

              <AlertDialogContentBasic
                title="Delete Item?"
                description="Are you sure you want to delete this item? There is no stock
              available for this item."
                className="max-w-[432px]"
              >
                <AlertDialogFooter>
                  <AlertDialogCancel asChild>
                    <Button size="2" intent="outline">
                      No, Keep
                    </Button>
                  </AlertDialogCancel>
                  <Button size="2" intent="secondary">
                    Yes, Delete
                  </Button>
                </AlertDialogFooter>
              </AlertDialogContentBasic>
            </AlertDialog>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
