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
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useState } from "react";
function PurchaseReturnTableActions({ children }) {
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  return (
    <>
      <DropdownMenu>
        <Tooltip>
          <DropdownMenuTrigger asChild>
            <TooltipTrigger asChild>{children}</TooltipTrigger>
          </DropdownMenuTrigger>
          <TooltipContent title="More Actions" />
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
      <AlertDialog
        open={openDeleteModal}
        onOpenChange={() => {
          setOpenDeleteModal(false);
        }}
      >
        <AlertDialogContentBasic
          title="Delete Purchase Return?"
          description="Are you sure you want to delete this transaction? The transaction
          cannot be recovered once it has been deleted."
          className="max-w-[432px]"
        >
          <AlertDialogFooter>
            <Button size="2" intent="outline">
              Yes, Delete
            </Button>
            <AlertDialogCancel asChild>
              <Button size="2" intent="danger">
                Cancel
              </Button>
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContentBasic>
      </AlertDialog>
    </>
  );
}

export { PurchaseReturnTableActions };
