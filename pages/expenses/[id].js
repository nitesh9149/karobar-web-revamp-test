import React from "react";
import { EditIcon, TrashIcon } from "@/components/icons";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { BodyMd, HeadingLg } from "@/components/ui/typography";
import { ExpenseTable } from "@/components/expenses/expense-table";
import { AddExpenseDialog } from "@/components/expenses/add-expense-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import {
  AddCategoryForm,
  CategoryDialogContent,
} from "@/components/add-category-form";
import { ExpensesLayoutWrapper } from "@/layouts/expenses";

export default function ExpenseDetailPage() {
  return (
    <section className="p-6 bg-background">
      <div className="border-b border-border pb-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:justify-between">
          <div className="space-y-1.5">
            <HeadingLg as="h3">House</HeadingLg>
            <BodyMd className="text-default-secondary">Rs. 42000</BodyMd>
          </div>
          <div className="flex items-start gap-2">
            <DeleteCategoryModal />
            <Dialog>
              <Tooltip>
                <TooltipTrigger asChild>
                  <DialogTrigger asChild>
                    <IconButton intent="neutralOutline" size="2">
                      <EditIcon />
                    </IconButton>
                  </DialogTrigger>
                </TooltipTrigger>
                <TooltipContent title="Edit Category" />
              </Tooltip>
              <CategoryDialogContent title="Edit Category">
                <AddCategoryForm />
              </CategoryDialogContent>
            </Dialog>
            <AddExpenseDialog />
          </div>
        </div>
      </div>
      <ExpenseTable />
    </section>
  );
}

function DeleteCategoryModal() {
  return (
    <AlertDialog>
      <Tooltip>
        <TooltipTrigger asChild>
          <AlertDialogTrigger asChild>
            <IconButton
              size="2"
              intent="neutralOutline"
              className="text-icon-error hover:text-icon-error"
            >
              <TrashIcon />
            </IconButton>
          </AlertDialogTrigger>
        </TooltipTrigger>
        <TooltipContent title="Delete Category" />
      </Tooltip>
      <AlertDialogContentBasic
        title="Cannot Delete This Category"
        description="You can't delete this category because there are expenses
            linked to it. Please remove or settle the expenses before deleting
            the category."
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
  );
}

ExpensesLayoutWrapper(ExpenseDetailPage);
