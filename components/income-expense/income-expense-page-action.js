"use client";
import { PageActions } from "@/components/ui/page";
import { AddEditIncomeExpenseDialog } from "./add-edit-income-expense-dialog";
function IncomeExpensePageAction({ type, paymentMethods, prevSerialNumber }) {
  return (
    <>
      <PageActions className="max-[600px]:ml-auto max-[600px]:flex-row-reverse max-[600px]:flex-grow flex-row">
        <AddEditIncomeExpenseDialog
          type={type}
          paymentMethods={paymentMethods}
          prevSerialNumber={prevSerialNumber}
        />
      </PageActions>
    </>
  );
}
export { IncomeExpensePageAction };
