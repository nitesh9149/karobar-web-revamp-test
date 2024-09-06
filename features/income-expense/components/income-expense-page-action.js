import { PageActions } from "@/components/ui/page";
import { AddEditIncomeExpenseDialog } from "./add-edit-income-expense-dialog";
import { Button } from "@/components/ui/button";
import { DialogTrigger } from "@/components/ui/dialog";
import { INCOME_EXPENSE_TYPE_TITLE_MAPPING } from "./add-edit-income-expense-form";
import { PlusIcon } from "@/components/icons";

function IncomeExpensePageAction({
  type,
  paymentMethods,
  isSerialLoading,
  prevSerialNumber,
}) {
  return (
    <>
      <PageActions className="max-[600px]:ml-auto max-[600px]:flex-row-reverse max-[600px]:flex-grow flex-row">
        <AddEditIncomeExpenseDialog
          type={type}
          isSerialLoading={isSerialLoading}
          paymentMethods={paymentMethods}
          prevSerialNumber={prevSerialNumber}
        >
          <DialogTrigger asChild>
            <Button iconStart={PlusIcon} size="2">
              Add New {INCOME_EXPENSE_TYPE_TITLE_MAPPING[type]}
            </Button>
          </DialogTrigger>
        </AddEditIncomeExpenseDialog>
      </PageActions>
    </>
  );
}
export { IncomeExpensePageAction };
