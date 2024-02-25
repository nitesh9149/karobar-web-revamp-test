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
import { Dialog, DialogContentBordered } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
} from "@/components/ui/alert-dialog";
import {
  BatchStockForm,
  SerialAddStock,
  SerialReduceStock,
  StockDialogContent,
  StockForm,
} from "./stock-form-dialog";

export function ItemOperationDropdown() {
  const [openAddStock, setOpenAddStock] = useState(false);
  const [openBatchAddStock, setOpenBatchAddStock] = useState(false);
  const [openSerialAddStock, setOpenSerialAddStock] = useState(false);
  const [openReduceStock, setOpenReduceStock] = useState(false);
  const [openBatchReduceStock, setOpenBatchReduceStock] = useState(false);
  const [openSerialReduceStock, setOpenSerialReduceStock] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button iconEnd={ChevronDown} intent="outline" size="2">
            Adjust Stock
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => setOpenAddStock(true)}>
            <DropdownMenuIcon>
              <AddStockIcon />
            </DropdownMenuIcon>
            Add Stock
          </DropdownMenuItem>

          <DropdownMenuItem
            intent="secondary"
            onSelect={() => setOpenReduceStock(true)}
          >
            <DropdownMenuIcon>
              <ReduceStockIcon />
            </DropdownMenuIcon>
            Reduce Stock
          </DropdownMenuItem>

          {/* for batched forms */}
          <DropdownMenuItem onSelect={() => setOpenBatchAddStock(true)}>
            <DropdownMenuIcon>
              <AddStockIcon />
            </DropdownMenuIcon>
            Add Stock (Batch)
          </DropdownMenuItem>

          <DropdownMenuItem
            intent="secondary"
            onSelect={() => setOpenBatchReduceStock(true)}
          >
            <DropdownMenuIcon>
              <ReduceStockIcon />
            </DropdownMenuIcon>
            Reduce Stock (Batch)
          </DropdownMenuItem>

          <DropdownMenuItem onSelect={() => setOpenSerialAddStock(true)}>
            <DropdownMenuIcon>
              <AddStockIcon />
            </DropdownMenuIcon>
            Add Stock (Serial No.)
          </DropdownMenuItem>

          <DropdownMenuItem
            intent="secondary"
            onSelect={() => setOpenSerialReduceStock(true)}
          >
            <DropdownMenuIcon>
              <ReduceStockIcon />
            </DropdownMenuIcon>
            Reduce Stock (Serial No.)
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={openSerialAddStock} onOpenChange={setOpenSerialAddStock}>
        <DialogContentBordered className="max-w-[32rem]" title="Add Stock">
          <SerialAddStock />
        </DialogContentBordered>
      </Dialog>

      <Dialog
        open={openSerialReduceStock}
        onOpenChange={setOpenSerialReduceStock}
      >
        <DialogContentBordered className="max-w-[32rem]" title="Reduce Stock">
          <SerialReduceStock />
        </DialogContentBordered>
      </Dialog>

      <Dialog open={openAddStock} onOpenChange={setOpenAddStock}>
        <StockDialogContent title="Add Stock">
          <StockForm type="add" />
        </StockDialogContent>
      </Dialog>

      <Dialog open={openBatchAddStock} onOpenChange={setOpenBatchAddStock}>
        <StockDialogContent title="Add Stock">
          <BatchStockForm type="add" />
        </StockDialogContent>
      </Dialog>

      <Dialog open={openReduceStock} onOpenChange={setOpenReduceStock}>
        <StockDialogContent title="Reduce Stock">
          <StockForm type="reduce" />
        </StockDialogContent>
      </Dialog>

      <Dialog
        open={openBatchReduceStock}
        onOpenChange={setOpenBatchReduceStock}
      >
        <StockDialogContent title="Reduce Stock">
          <BatchStockForm type="reduce" />
        </StockDialogContent>
      </Dialog>
    </>
  );
}

export function ItemActionDropdown() {
  const [openEditModal, setOpenEditModal] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <IconButton intent="neutralOutline">
            <VerticalDotIcon />
          </IconButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => setOpenEditModal(true)}>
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
          <DropdownMenuItem
            intent="error"
            onSelect={() => setOpenDeleteModal(true)}
          >
            <DropdownMenuIcon>
              <TrashIcon />
            </DropdownMenuIcon>
            Delete Item
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={openEditModal} onOpenChange={setOpenEditModal}>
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

      <AlertDialog open={openDeleteModal} onOpenChange={setOpenDeleteModal}>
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
    </>
  );
}
