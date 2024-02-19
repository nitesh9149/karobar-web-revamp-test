"use client";

import React from "react";
import { EditIcon, PlusIcon, TrashFill, TrashIcon } from "@/components/icons";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { BodyMd, HeadingLg } from "@/components/ui/typography";
import { ExpenseTable } from "@/components/expenses/expense-table";
import { AddExpenseDialog } from "@/components/expenses/add-expense-dialog";
import { AddCategoryDialog } from "@/components/expenses/add-category-dialog";

export default function ExpenseDetailPage({ params: { id } }) {
  return (
    <section className="p-6 bg-background">
      <div className="border-b border-border pb-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:justify-between">
          <div className="space-y-1.5">
            <HeadingLg as="h3">House</HeadingLg>
            <BodyMd className="text-default-secondary">Rs. 42000</BodyMd>
          </div>
          <div className="flex items-start gap-1.5">
            <DeleteCategoryModal />
            <AddCategoryDialog mode="Edit" />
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
      <AlertDialogTrigger asChild>
        <IconButton
          size="2"
          intent="neutralOutline"
          label="Delete Expense Category"
          className="text-icon-error hover:text-icon-error"
        >
          <TrashIcon />
        </IconButton>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Cannot Delete This Category</AlertDialogTitle>
          <AlertDialogDescription>
            You can&apos;t delete this category because there are expenses
            linked to it. Please remove or settle the expenses before deleting
            the category.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel asChild>
            <Button size="2" intent="outline">
              Okay, Got It
            </Button>
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
