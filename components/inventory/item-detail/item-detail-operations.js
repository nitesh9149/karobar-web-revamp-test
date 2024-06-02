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
import { Button, ButtonWithLoader } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  BatchStockForm,
  SerialAddStock,
  SerialReduceStock,
  SerialStockDialogContent,
  StockDialogContent,
  StockForm,
} from "./stock-form-dialog";
import { useDialogWithDropdown } from "@/hooks/use-dialog-with-dropdown";
import { useState } from "react";
import { useDeleteInventoryItem } from "@/query-mutations/inventory";
import { useRouter } from "next/router";
import { useToast } from "@/hooks/use-toast";

export function ItemOperationDropdown({ item }) {
  const {
    dialogOpen,
    dropdownOpen,
    setDropdownOpen,
    handleDialogItemOpenChange,
  } = useDialogWithDropdown();

  const [isAddStockDialogOpen, setAddStockDialogOpen] = useState(false);
  const [isReduceStockDialogOpen, setReduceStockDialogOpen] = useState(false);

  function handleDropdownMenuItemSelect(event) {
    event.preventDefault();
  }

  return (
    <>
      <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
        <DropdownMenuTrigger asChild>
          <Button iconEnd={ChevronDown} intent="outline" size="2">
            Adjust Stock
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent hidden={dialogOpen}>
          <Dialog
            open={isAddStockDialogOpen}
            onOpenChange={() => {
              setAddStockDialogOpen(!isAddStockDialogOpen);
              handleDialogItemOpenChange(!isAddStockDialogOpen);
            }}
          >
            <DialogTrigger asChild>
              <DropdownMenuItem onSelect={handleDropdownMenuItemSelect}>
                <DropdownMenuIcon>
                  <AddStockIcon />
                </DropdownMenuIcon>
                Add Stock
              </DropdownMenuItem>
            </DialogTrigger>
            <StockDialogContent title="Add Stock">
              <StockForm
                type="add"
                item={item}
                onClose={() => {
                  handleDialogItemOpenChange(false);
                  setAddStockDialogOpen(false);
                }}
              />
            </StockDialogContent>
          </Dialog>

          <Dialog
            open={isReduceStockDialogOpen}
            onOpenChange={() => {
              setReduceStockDialogOpen(!isReduceStockDialogOpen);
              handleDialogItemOpenChange(!isReduceStockDialogOpen);
            }}
          >
            <DialogTrigger asChild>
              <DropdownMenuItem
                intent="secondary"
                onSelect={handleDropdownMenuItemSelect}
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
                  setReduceStockDialogOpen(false);
                }}
              />
            </StockDialogContent>
          </Dialog>

          {/* for batched forms */}
          <Dialog onOpenChange={handleDialogItemOpenChange}>
            <DialogTrigger asChild>
              <DropdownMenuItem onSelect={handleDropdownMenuItemSelect}>
                <DropdownMenuIcon>
                  <AddStockIcon />
                </DropdownMenuIcon>
                Add Stock (Batch)
              </DropdownMenuItem>
            </DialogTrigger>

            <StockDialogContent title="Add Stock">
              <BatchStockForm type="add" />
            </StockDialogContent>
          </Dialog>

          <Dialog onOpenChange={handleDialogItemOpenChange}>
            <DialogTrigger asChild>
              <DropdownMenuItem
                intent="secondary"
                onSelect={handleDropdownMenuItemSelect}
              >
                <DropdownMenuIcon>
                  <ReduceStockIcon />
                </DropdownMenuIcon>
                Reduce Stock (Batch)
              </DropdownMenuItem>
            </DialogTrigger>

            <StockDialogContent title="Reduce Stock">
              <BatchStockForm type="reduce" />
            </StockDialogContent>
          </Dialog>

          <Dialog onOpenChange={handleDialogItemOpenChange}>
            <DialogTrigger asChild>
              <DropdownMenuItem onSelect={handleDropdownMenuItemSelect}>
                <DropdownMenuIcon>
                  <AddStockIcon />
                </DropdownMenuIcon>
                Add Stock (Serial No.)
              </DropdownMenuItem>
            </DialogTrigger>

            <SerialStockDialogContent title="Add Stock">
              <SerialAddStock />
            </SerialStockDialogContent>
          </Dialog>

          <Dialog onOpenChange={handleDialogItemOpenChange}>
            <DialogTrigger asChild>
              <DropdownMenuItem
                intent="secondary"
                onSelect={handleDropdownMenuItemSelect}
              >
                <DropdownMenuIcon>
                  <ReduceStockIcon />
                </DropdownMenuIcon>
                Reduce Stock (Serial No.)
              </DropdownMenuItem>
            </DialogTrigger>

            <SerialStockDialogContent title="Reduce Stock">
              <SerialReduceStock item={item} />
            </SerialStockDialogContent>
          </Dialog>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}

export function ItemActionDropdown({ item }) {
  const { toast } = useToast();
  const {
    dropdownOpen,
    setDropdownOpen,
    dialogOpen,
    handleDialogItemOpenChange,
  } = useDialogWithDropdown();

  function handleDropdownMenuItemSelect(event) {
    event.preventDefault();
  }
  const [isDeleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const router = useRouter();

  const deleteItemMutation = useDeleteInventoryItem(item?.idx, {
    onSuccess: () => {
      toast({
        title: "Item moved to Recycle Bin",
      });
      setDeleteDialogOpen(false);
      router.push("/inventory/item-detail");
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
        <DropdownMenuTrigger asChild>
          <IconButton intent="neutralOutline">
            <VerticalDotIcon />
          </IconButton>
        </DropdownMenuTrigger>

        <DropdownMenuContent hidden={dialogOpen}>
          <AlertDialog onOpenChange={handleDialogItemOpenChange}>
            <AlertDialogTrigger asChild>
              <DropdownMenuItem onSelect={handleDropdownMenuItemSelect}>
                <DropdownMenuIcon>
                  <EditIcon />
                </DropdownMenuIcon>
                Edit Item
              </DropdownMenuItem>
            </AlertDialogTrigger>
            <AlertDialogContentBasic
              className="max-w-[432px]"
              title="Stock Availability Alert"
              description="This item cannot be deleted as there is still stock available.
              Please sell or reduce the stock to zero before attempting to
              delete the item."
            >
              <AlertDialogFooter>
                <AlertDialogCancel asChild>
                  <Button size="2" intent="outline">
                    Okay, Got It
                  </Button>
                </AlertDialogCancel>
              </AlertDialogFooter>
            </AlertDialogContentBasic>
          </AlertDialog>

          <DropdownMenuItem>
            <DropdownMenuIcon>
              <ShareIcon />
            </DropdownMenuIcon>
            Share Item
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <AlertDialog
            open={isDeleteDialogOpen}
            onOpenChange={() => {
              setDeleteDialogOpen(!isDeleteDialogOpen);
              handleDialogItemOpenChange(!isDeleteDialogOpen);
            }}
          >
            <AlertDialogTrigger asChild>
              <DropdownMenuItem
                intent="error"
                onSelect={handleDropdownMenuItemSelect}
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
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
