"use client";
import { EditIcon, TrashIcon } from "@/components/icons";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useState } from "react";
function PurchaseReturnActions({ children }) {
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  return (
    <>
      <DropdownMenu>
        <Tooltip>
          <DropdownMenuTrigger asChild>
            <TooltipTrigger asChild>{children}</TooltipTrigger>
          </DropdownMenuTrigger>
          <TooltipContent title="More Action" />
        </Tooltip>
        <DropdownMenuContent align="end">
          <DropdownMenuItem>
            <DropdownMenuIcon>
              <EditIcon />
            </DropdownMenuIcon>
            Edit Purchase Return
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => {
              setOpenDeleteModal(true);
            }}
            intent="error"
          >
            <DropdownMenuIcon>
              <TrashIcon />
            </DropdownMenuIcon>
            Delete Purchase Return
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Dialog
        open={openDeleteModal}
        onOpenChange={() => {
          setOpenDeleteModal(false);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Purchase Return</DialogTitle>
          </DialogHeader>
          <DialogDescription className="pt-2 pb-4">
            Are you sure you want to delete this transaction? The transaction
            cannot be recovered once it has been deleted.
          </DialogDescription>
          <DialogFooter>
            <Button intent="outline">Yes, Delete</Button>
            <DialogClose asChild>
              <Button intent="danger">Cancel</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export { PurchaseReturnActions };
