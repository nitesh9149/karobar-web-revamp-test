"use client";

import React from "react";
import { PdfIcon, TrashIcon } from "@/components/icons";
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
import { BodyMd, HeadingLg, HeadingXl } from "@/components/ui/typography";
import { TransactionTable } from "@/components/dashboard/manage-account/transaction-table";

export default function AccountTypePage({ params: { type } }) {
  return (
    <section className="p-6 bg-background">
      <div className="border-b border-border pb-6">
        <div className="flex flex-col gap-6">
          <HeadingLg as="h3">House</HeadingLg>
          <div className="w-full flex items-center justify-between">
            <div className="space-y-1.5">
              <BodyMd className="text-default-secondary">
                Current Balance
              </BodyMd>
              <HeadingXl className="text-primary-hover">Rs. 0</HeadingXl>
            </div>
            <Button iconStart={PdfIcon} intent="plain">
              View Report
            </Button>
          </div>
        </div>
      </div>
      <TransactionTable />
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
