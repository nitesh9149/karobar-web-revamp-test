"use client";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import React, { useState } from "react";
import {
  IncomeExpenseDialogContent,
  IncomeExpenseForm,
} from "./add-edit-income-expense-form";
import { Button } from "../ui/button";
import { ChevronLeft, EditIcon, PlusIcon } from "../icons";
import { IconButton } from "../ui/icon-button";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { useToggle } from "@/hooks/use-toggle";
import {
  AddEditCategoryForm,
  CategoryDialogContent,
} from "./add-edit-income-expense-category-form";

export const AddEditIncomeExpenseDialog = ({
  mode = "Add",
  expenseDetail,
  paymentMethods,
  category,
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
        <IncomeExpenseDialogContent
          hidden={showPrefixDialog}
          title={mode == "Add" ? `Add ${typeTitle}` : `Edit ${typeTitle}`}
        >
          <IncomeExpenseForm
            mode={mode}
            type={type}
            expenseDetail={expenseDetail}
            category={category}
            openCategoryDialog={openCategoryDialog}
            showPrefixDialog={showPrefixDialog}
            togglePrefixDialog={togglePrefixDialog}
            paymentMethods={paymentMethods}
            onSaveExpense={() => {
              setShowExpenseDialog(false);
            }}
          />
        </IncomeExpenseDialogContent>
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
          <AddEditCategoryForm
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
