"use client";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import React, { useState } from "react";
import { ExpenseDialogContent, ExpenseForm } from "./add-expense-form";
import { Button } from "../ui/button";
import { ChevronLeft, EditIcon, PlusIcon } from "../icons";
import { IconButton } from "../ui/icon-button";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { useToggle } from "@/hooks/use-toggle";
import {
  AddCategoryForm,
  CategoryDialogContent,
} from "./add-expense-category-form";

export const AddExpenseDialog = ({
  mode = "Add",
  expenseDetail,
  type = "expense",
  isLoading,
}) => {
  const [showExpenseDialog, setShowExpenseDialog] = useState(false);
  const [showPrefixDialog, togglePrefixDialog] = useToggle(false);
  const [showCategoryDialog, setShowCategoryDialog] = useState(false);
  const openCategoryDialog = () => {
    setShowExpenseDialog(false);
    setShowCategoryDialog(true);
  };
  const typeTitle = type === "income" ? "Income" : "Expense";
  return (
    <>
      <Dialog open={showExpenseDialog} onOpenChange={setShowExpenseDialog}>
        <Tooltip>
          <DialogTrigger asChild>
            {mode === "Add" ? (
              <Button disabled={isLoading} iconStart={PlusIcon} size="2">
                Add New {typeTitle}
              </Button>
            ) : (
              <TooltipTrigger asChild>
                <IconButton intent="ghost" size="2" label="Edit Expense Item">
                  <EditIcon />
                </IconButton>
              </TooltipTrigger>
            )}
          </DialogTrigger>
          <TooltipContent title={`Edit ${typeTitle}`} />
        </Tooltip>
        <ExpenseDialogContent
          hidden={showPrefixDialog}
          title={mode == "Add" ? `Add ${typeTitle}` : `Edit ${typeTitle}`}
        >
          <ExpenseForm
            mode={mode}
            type={type}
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
      {/* this dialog will be inside select search expense category combo-box in future */}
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
