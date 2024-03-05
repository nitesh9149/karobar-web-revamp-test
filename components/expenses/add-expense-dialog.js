"use client";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import React, { useState } from "react";
import { ExpenseDialogContent, ExpenseForm } from "./add-expense-form";
import { Button } from "../ui/button";
import { ChevronLeft, EditIcon, PlusIcon } from "../icons";
import { PrefixDialogContent, PrefixForm } from "../sales/payment/prefix-form";
import { IconButton } from "../ui/icon-button";
import { AddCategoryForm, CategoryDialogContent } from "../add-category-form";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";

export const AddExpenseDialog = ({ mode = "Add" }) => {
  const [showExpenseDialog, setShowExpenseDialog] = useState(false);
  const [showPrefixDialog, setShowPrefixDialog] = useState(false);
  const [showCategoryDialog, setShowCategoryDialog] = useState(false);
  const openPrefixDialog = () => {
    setShowExpenseDialog(false);
    setShowPrefixDialog(true);
  };

  const onPrefixClose = () => {
    setShowPrefixDialog(false);
  };

  const openCategoryDialog = () => {
    setShowExpenseDialog(false);
    setShowCategoryDialog(true);
  };

  return (
    <>
      <Dialog open={showExpenseDialog} onOpenChange={setShowExpenseDialog}>
        <Tooltip>
          <DialogTrigger asChild>
            {mode === "Add" ? (
              <Button iconStart={PlusIcon} size="2">
                Add New Expense
              </Button>
            ) : (
              <TooltipTrigger asChild>
                <IconButton intent="ghost" size="2" label="Edit Expense Item">
                  <EditIcon />
                </IconButton>
              </TooltipTrigger>
            )}
          </DialogTrigger>
          <TooltipContent title="Edit Item" />
        </Tooltip>
        <ExpenseDialogContent title="Add Expense">
          <ExpenseForm
            openPrefixDialog={openPrefixDialog}
            openCategoryDialog={openCategoryDialog}
          />
        </ExpenseDialogContent>
      </Dialog>
      <Dialog open={showPrefixDialog} onOpenChange={onPrefixClose}>
        <PrefixDialogContent
          title="Add Prefix"
          leadingNode={
            <IconButton
              intent="ghost"
              label="Back to Expenses"
              onClick={() => {
                setShowExpenseDialog(true);
                setShowPrefixDialog(false);
              }}
            >
              <ChevronLeft />
            </IconButton>
          }
        >
          <PrefixForm onClose={onPrefixClose} />
        </PrefixDialogContent>
      </Dialog>
      <Dialog open={showCategoryDialog} onOpenChange={setShowCategoryDialog}>
        <CategoryDialogContent
          title="Add Expense Category"
          leadingNode={
            <IconButton
              intent="ghost"
              size="1"
              label="Back to Expenses"
              onClick={() => {
                setShowExpenseDialog(true);
                setShowCategoryDialog(false);
              }}
            >
              <ChevronLeft />
            </IconButton>
          }
        >
          <AddCategoryForm />
        </CategoryDialogContent>
      </Dialog>
    </>
  );
};
