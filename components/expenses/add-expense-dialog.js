"use client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import React, { useState } from "react";
import { ExpenseForm } from "./add-expense-form";
import { Button } from "../ui/button";
import { ChevronLeft, EditIcon, PlusIcon } from "../icons";
import { PrefixForm } from "../sales/payment-in/prefix-form";
import { IconButton } from "../ui/icon-button";
import { AddCategoryForm } from "../settings/parties/add-category-form";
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
        <DialogContent className="p-0 max-w-[550px]">
          <DialogHeader className="border-b border-b-soft py-3.5 px-6">
            <DialogTitle>Add Expense</DialogTitle>
          </DialogHeader>
          <ExpenseForm
            openPrefixDialog={openPrefixDialog}
            openCategoryDialog={openCategoryDialog}
          />
        </DialogContent>
      </Dialog>
      <Dialog open={showPrefixDialog} onOpenChange={onPrefixClose}>
        <DialogContent className="p-0 max-w-[400px]">
          <DialogHeader className="flex-row md:flex-row items-center gap-2 py-3 px-6 border-b-2 border-b-soft">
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
            <DialogTitle>Add Prefix</DialogTitle>
          </DialogHeader>
          <PrefixForm onClose={onPrefixClose} />
        </DialogContent>
      </Dialog>
      <Dialog open={showCategoryDialog} onOpenChange={setShowCategoryDialog}>
        <DialogContent className="p-0 max-w-[400px]">
          <DialogHeader className="flex-row md:flex-row items-center gap-2 py-3.5 px-6 border-b-2 border-b-soft">
            <IconButton
              intent="ghost"
              label="Back to Expenses"
              onClick={() => {
                setShowExpenseDialog(true);
                setShowCategoryDialog(false);
              }}
            >
              <ChevronLeft />
            </IconButton>
            <DialogTitle>Add Expense Category</DialogTitle>
          </DialogHeader>
          <AddCategoryForm />
        </DialogContent>
      </Dialog>
    </>
  );
};
