import { Dialog } from "@/components/ui/dialog";
import React, { useRef, useState } from "react";
import {
  IncomeExpenseDialogContent,
  IncomeExpenseForm,
} from "./add-edit-income-expense-form";
import { useToggle } from "@/hooks/use-toggle";
import { useSerialNumbers } from "@/features/transaction/queries-mutations";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import { useIncrementSerialNumber } from "@/hooks/use-increment-serial-number";

const AddEditIncomeExpenseDialog = ({
  open,
  onOpenChange,
  editMode = false,
  isDisableSaveAndAddnew = false,
  expenseDetail,
  paymentMethods,
  // prevSerialNumber,
  isSerialLoading,
  category,
  children,
  type = "expense",
}) => {
  const isControlledRef = useRef(
    typeof open === "boolean" && typeof onOpenChange === "function",
  );
  const [showExpenseDialog, setShowExpenseDialog] = useState(false);
  const [showPrefixDialog, togglePrefixDialog] = useToggle(false);

  const openCategoryDialog = () => {
    setShowExpenseDialog(false);
  };

  return (
    <>
      <Dialog
        open={isControlledRef.current ? open : showExpenseDialog}
        onOpenChange={
          isControlledRef.current ? onOpenChange : setShowExpenseDialog
        }
      >
        {children}

        <IncomeExpenseDialogContent
          hidden={showPrefixDialog}
          isSerialLoading={isSerialLoading}
          type={type}
          editMode={editMode}
        >
          <IncomeExpenseForm
            editMode={editMode}
            isSerialLoading={isSerialLoading}
            type={type}
            isDisableSaveAndAddnew={isDisableSaveAndAddnew}
            expenseDetail={expenseDetail}
            // prevSerialNumber={prevSerialNumber}
            category={category}
            openCategoryDialog={openCategoryDialog}
            showPrefixDialog={showPrefixDialog}
            togglePrefixDialog={togglePrefixDialog}
            paymentMethods={paymentMethods}
            onSaveExpense={() => {
              setShowExpenseDialog(false);
              onOpenChange?.(false);
            }}
          />
        </IncomeExpenseDialogContent>
      </Dialog>
    </>
  );
};

function AddEditIncomeExpenseDialogWrapper({
  open,
  onOpenChange,
  type,
  children,
}) {
  const {
    isFetching: isSerialFetching,
    isLoading: isSerialLoading,
    data: serialNumbers,
  } = useSerialNumbers();

  const { data: paymentAccounts } = usePaymentAccounts();
  const prevSerialNumber = useIncrementSerialNumber({
    type,
    data: serialNumbers,
  });
  return (
    <AddEditIncomeExpenseDialog
      type={type}
      open={open}
      onOpenChange={onOpenChange}
      isSerialLoading={isSerialFetching || isSerialLoading}
      paymentMethods={paymentAccounts}
      prevSerialNumber={prevSerialNumber}
    >
      {children}
    </AddEditIncomeExpenseDialog>
  );
}

export { AddEditIncomeExpenseDialog, AddEditIncomeExpenseDialogWrapper };
