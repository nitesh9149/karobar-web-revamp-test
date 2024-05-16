"use client";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import React, { useState } from "react";
import { ExpenseDialogContent, ExpenseForm } from "./add-expense-form";
import { Button } from "../ui/button";
import { ChevronLeft, EditIcon, PlusIcon } from "../icons";
import { IconButton } from "../ui/icon-button";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { useToggle } from "@/hooks/use-toggle";
import { useSerialNumbers } from "@/query-mutations/transactions";
import { AddCategoryForm, CategoryDialogContent } from "./add-expense-category-form";

export const AddExpenseDialog = ({ mode = "Add", expenseDetail }) => {
  const [showExpenseDialog, setShowExpenseDialog] = useState(false);
  const [showPrefixDialog, togglePrefixDialog] = useToggle(false);
  const [showCategoryDialog, setShowCategoryDialog] = useState(false);

  const openCategoryDialog = () => {
    setShowExpenseDialog(false);
    setShowCategoryDialog(true);
  };
  function incrementSerialNumber(inputString) {
    if (!inputString) return "";
    const splitNumbers = inputString.split("/");

    // If there is only one part, meaning no "/", just increment the number
    if (splitNumbers.length === 1) {
      const number = parseInt(splitNumbers[0]);
      return (number + 1).toString();
    }

    // If there is a "/", increment the number after the "/"
    const number = parseInt(splitNumbers[1]);
    splitNumbers[1] = (number + 1).toString();
    // Join the parts back together with "/"
    return splitNumbers.join("/");
  }
  const { data: prevSerialNumber } = useSerialNumbers();
  const serialNumber = incrementSerialNumber(prevSerialNumber?.["expense"]);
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
        <ExpenseDialogContent
          hidden={showPrefixDialog}
          title={mode == "Add" ? "Add Expense" : "Edit Expense"}
        >
          <ExpenseForm
            mode={mode}
            serialNumber={mode === "Add" ? serialNumber : expenseDetail?.number}
            expenseDetail={expenseDetail}
            openCategoryDialog={openCategoryDialog}
            showPrefixDialog={showPrefixDialog}
            togglePrefixDialog={togglePrefixDialog}
            onSaveExpense={() => {
              setShowExpenseDialog(false);
            }}
          />
        </ExpenseDialogContent>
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
          <AddCategoryForm
            mode="add"
            category={{ type: "expense" }}
            onCategoryCreate={() => {
              setShowCategoryDialog(false);
              setShowExpenseDialog(true);
            }}
          />
        </CategoryDialogContent>
      </Dialog>
    </>
  );
};
