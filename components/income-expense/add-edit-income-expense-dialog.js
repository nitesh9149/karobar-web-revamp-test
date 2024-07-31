"use client";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import React, { useState } from "react";
import {
  IncomeExpenseDialogContent,
  IncomeExpenseForm,
} from "./add-edit-income-expense-form";
import { Button } from "../ui/button";
import { EditIcon, PlusIcon } from "../icons";
import { IconButton } from "../ui/icon-button";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { useToggle } from "@/hooks/use-toggle";

export const AddEditIncomeExpenseDialog = ({
  editMode = false,
  isDisableSaveAndAddnew = false,
  expenseDetail,
  paymentMethods,
  prevSerialNumber,
  category,
  type = "expense",
}) => {
  const [showExpenseDialog, setShowExpenseDialog] = useState(false);
  const [showPrefixDialog, togglePrefixDialog] = useToggle(false);
  const openCategoryDialog = () => {
    setShowExpenseDialog(false);
  };

  const typeTitle = type === "income" ? "Income" : "Expense";
  return (
    <>
      <Dialog open={showExpenseDialog} onOpenChange={setShowExpenseDialog}>
        <Tooltip>
          <DialogTrigger asChild>
            {!editMode ? (
              <Button iconStart={PlusIcon} size="2">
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
          title={!editMode ? `Add ${typeTitle}` : `Edit ${typeTitle}`}
        >
          <IncomeExpenseForm
            editMode={editMode}
            type={type}
            isDisableSaveAndAddnew={isDisableSaveAndAddnew}
            expenseDetail={expenseDetail}
            prevSerialNumber={prevSerialNumber}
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
    </>
  );
};
