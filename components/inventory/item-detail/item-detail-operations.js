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

export function ItemOperationDropdown() {
  const {
    dialogOpen,
    dropdownOpen,
    setDropdownOpen,
    handleDialogItemOpenChange,
  } = useDialogWithDropdown();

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
          <Dialog onOpenChange={handleDialogItemOpenChange}>
            <DialogTrigger asChild>
              <DropdownMenuItem onSelect={handleDropdownMenuItemSelect}>
                <DropdownMenuIcon>
                  <AddStockIcon />
                </DropdownMenuIcon>
                Add Stock
              </DropdownMenuItem>
            </DialogTrigger>
            <StockDialogContent title="Add Stock">
              <StockForm type="add" />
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
                Reduce Stock
              </DropdownMenuItem>
            </DialogTrigger>

            <StockDialogContent title="Reduce Stock">
              <StockForm type="reduce" />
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
              <SerialReduceStock />
            </SerialStockDialogContent>
          </Dialog>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}

export function ItemActionDropdown() {
  const {
    dropdownOpen,
    setDropdownOpen,
    dialogOpen,
    handleDialogItemOpenChange,
  } = useDialogWithDropdown();

  function handleDropdownMenuItemSelect(event) {
    event.preventDefault();
  }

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

          <AlertDialog onOpenChange={handleDialogItemOpenChange}>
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
                <AlertDialogAction asChild>
                  <Button size="2" intent="secondary">
                    Yes, Delete
                  </Button>
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContentBasic>
          </AlertDialog>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
