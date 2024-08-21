import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import React, { useState } from "react";
import {
  IncomeExpenseDialogContent,
  IncomeExpenseForm,
} from "./add-edit-income-expense-form";
import { EditIcon, PlusIcon } from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useToggle } from "@/hooks/use-toggle";
import { Button } from "@/components/ui/button";

export const AddEditIncomeExpenseDialog = ({
  editMode = false,
  isDisableSaveAndAddnew = false,
  expenseDetail,
  paymentMethods,
  prevSerialNumber,
  isSerialLoading,
  category,
  children,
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
            {editMode ? (
              <TooltipTrigger asChild>
                <IconButton intent="ghost" size="2" label="Edit Expense Item">
                  <EditIcon />
                </IconButton>
              </TooltipTrigger>
            ) : (
              children ?? (
                <Button iconStart={PlusIcon} size="2">
                  Add New {typeTitle}
                </Button>
              )
            )}
          </DialogTrigger>
          <TooltipContent title={`Edit ${typeTitle}`} />
        </Tooltip>
        <IncomeExpenseDialogContent
          hidden={showPrefixDialog}
          isSerialLoading={isSerialLoading}
          type={type}
          editMode={editMode}
          title={!editMode ? `Add ${typeTitle}` : `Edit ${typeTitle}`}
        >
          <IncomeExpenseForm
            editMode={editMode}
            isSerialLoading={isSerialLoading}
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
