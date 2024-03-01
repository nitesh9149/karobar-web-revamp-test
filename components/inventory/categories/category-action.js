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
import { Button } from "@/components/ui/button";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
function CategoryActions({ children }) {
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
            Edit Category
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
            Delete Category
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <AlertDialog
        open={openDeleteModal}
        onOpenChange={() => {
          setOpenDeleteModal(false);
        }}
      >
        <AlertDialogContent className="lg:max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Item Category</AlertDialogTitle>
          </AlertDialogHeader>
          <AlertDialogDescription className="text-default pt-1">
            Are you sure you want to delete this item category? This action
            cannot be undone.
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel asChild>
              <Button size="2" intent="outline">
                No, Keep
              </Button>
            </AlertDialogCancel>
            <Button size="2" intent="danger">
              Yes, Delete
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export { CategoryActions };
