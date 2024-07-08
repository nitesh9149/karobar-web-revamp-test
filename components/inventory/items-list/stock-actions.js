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
import { Button, ButtonWithLoader } from "@/components/ui/button";
import { useDialogWithDropdown } from "@/hooks/use-dialog-with-dropdown";
import { useDeleteInventoryItem } from "@/query-mutations/inventory";
import { useToast } from "@/hooks/use-toast";

export function StockActions({ children, item }) {
  const {
    dialogOpen,
    dropdownOpen,
    setDropdownOpen,
    handleDialogItemOpenChange,
  } = useDialogWithDropdown();

  const { toast } = useToast();
  const [openDeleteItem, setOpenDeleteItem] = useState(false);
  const [openReduceStock, setOpenReduceStock] = useState(false);
  const [openAddStock, setOpenAddStock] = useState(false);

  const deleteItemMutation = useDeleteInventoryItem(item?.idx, {
    onSuccess: (response) => {
      const message = response.detail;
      toast({
        title: message || "Item moved to recycle bin successfully",
      });
      setOpenDeleteItem(false);
    },
    onError: ({ response }) => {
      const message =
        response?.non_field_errors?.[0] ?? response?.field_errors?.[0];

      if (message) {
        toast({
          intent: "destructiveOutline",
          title: message || "Something went wrong",
        });
      }
    },
  });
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
            <Dialog
              open={openAddStock}
              onOpenChange={() => {
                setOpenAddStock(!openAddStock);
                handleDialogItemOpenChange(!openAddStock);
              }}
            >
              <DialogTrigger asChild>
                <DropdownMenuItem
                  onSelect={(e) => {
                    e.preventDefault();
                  }}
                >
                  <DropdownMenuIcon>
                    <AddStockIcon />
                  </DropdownMenuIcon>
                  Add Stock
                </DropdownMenuItem>
              </DialogTrigger>

              <StockDialogContent title="Add Stock">
                <StockForm
                  type="add"
                  onClose={() => {
                    handleDialogItemOpenChange(false);
                    setOpenAddStock(false);
                  }}
                  item={item}
                />
              </StockDialogContent>
            </Dialog>

            <Dialog
              open={openReduceStock}
              onOpenChange={() => {
                setOpenReduceStock(!openReduceStock);
                handleDialogItemOpenChange(!openReduceStock);
              }}
            >
              <DialogTrigger asChild>
                <DropdownMenuItem
                  intent="secondary"
                  onSelect={(e) => {
                    e.preventDefault();
                  }}
                >
                  <DropdownMenuIcon>
                    <ReduceStockIcon />
                  </DropdownMenuIcon>
                  Reduce Stock
                </DropdownMenuItem>
              </DialogTrigger>
              <StockDialogContent title="Reduce Stock">
                <StockForm
                  type="reduce"
                  item={item}
                  onClose={() => {
                    handleDialogItemOpenChange(false);
                    setOpenReduceStock(false);
                  }}
                />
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

            <AlertDialog
              open={openDeleteItem}
              onOpenChange={() => {
                setOpenDeleteItem(!openDeleteItem);
                handleDialogItemOpenChange(!openDeleteItem);
              }}
            >
              <AlertDialogTrigger asChild>
                <DropdownMenuItem
                  intent="error"
                  onSelect={(e) => {
                    e.preventDefault();
                  }}
                >
                  <DropdownMenuIcon>
                    <TrashIcon />
                  </DropdownMenuIcon>
                  Delete Item
                </DropdownMenuItem>
              </AlertDialogTrigger>

              <AlertDialogContentBasic
                title="Delete Item?"
                description="Are you sure you want to delete this item? It will not be available in the inventory section after it is deleted."
                className="max-w-[432px]"
              >
                <AlertDialogFooter>
                  <AlertDialogCancel asChild>
                    <Button size="2" intent="outline">
                      No, Keep
                    </Button>
                  </AlertDialogCancel>
                  <ButtonWithLoader
                    disabledAndLoading={deleteItemMutation.isPending}
                    onClick={() => deleteItemMutation.mutate()}
                    size="2"
                    intent="secondary"
                  >
                    Yes, Delete
                  </ButtonWithLoader>
                </AlertDialogFooter>
              </AlertDialogContentBasic>
            </AlertDialog>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
