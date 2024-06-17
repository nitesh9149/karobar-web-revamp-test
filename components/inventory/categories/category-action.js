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
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContentBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import { AddEditCategoryForm } from "./add-edit-category-form";
import { useDialogWithDropdown } from "@/hooks/use-dialog-with-dropdown";
import { useToast } from "@/hooks/use-toast";
import { useDeleteInventoryCategory } from "@/query-mutations/inventory-categories";
import { useRouter } from "next/router";
function CategoryActions({ children, categoryDetail }) {
  const {
    dialogOpen,
    dropdownOpen,
    setDropdownOpen,
    handleDialogItemOpenChange,
  } = useDialogWithDropdown();
  function handleDropdownMenuItemSelect(event) {
    event.preventDefault();
  }

  const router = useRouter();

  const { toast } = useToast();

  const { mutate, isPending } = useDeleteInventoryCategory({
    onSuccess: () => {
      toast({
        title: "Inventory Category Deleted Successfullly",
      });
      handleDialogItemOpenChange(false);
      router.push("/inventory/categories");
    },
  });
  
  function deleteCategory() {
    mutate(categoryDetail?.idx);
  }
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
          <Dialog onOpenChange={handleDialogItemOpenChange}>
            <DialogTrigger asChild>
              <DropdownMenuItem onSelect={handleDropdownMenuItemSelect}>
                <DropdownMenuIcon>
                  <EditIcon />
                </DropdownMenuIcon>
                Edit Category
              </DropdownMenuItem>
            </DialogTrigger>
            <DialogContentBordered className="max-w-[530px]" title="Edit Category">
              <AddEditCategoryForm
                afterSuccess={() => {
                  handleDialogItemOpenChange(false);
                }}
                category={categoryDetail}
                mode="edit"
              />
            </DialogContentBordered>
          </Dialog>
          <AlertDialog onOpenChange={handleDialogItemOpenChange}>
            <AlertDialogTrigger asChild>
              <DropdownMenuItem
                intent="error"
                onSelect={handleDropdownMenuItemSelect}
              >
                <DropdownMenuIcon>
                  <TrashIcon />
                </DropdownMenuIcon>
                Delete Category
              </DropdownMenuItem>
            </AlertDialogTrigger>

            <AlertDialogContentBasic
              title="Delete Item Category?"
              description="Are you sure you want to delete this item category? This action
          cannot be undone."
              className="max-w-[432px]"
            >
              <AlertDialogFooter>
                <AlertDialogCancel asChild>
                  <Button size="2" intent="outline">
                    No, Keep
                  </Button>
                </AlertDialogCancel>
                <Button
                  onClick={deleteCategory}
                  disabledAndLoading={isPending}
                  size="2"
                  intent="secondary"
                >
                  Yes, Delete
                </Button>
              </AlertDialogFooter>
            </AlertDialogContentBasic>
          </AlertDialog>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}

export { CategoryActions };
