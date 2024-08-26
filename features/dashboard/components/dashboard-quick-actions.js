import { PlusIcon, UnfoldIcon } from "@/components/icons";
import { Button, ButtonLink } from "@/components/ui/button";
import { useBusinessStore } from "@/stores/business";
import { Fragment } from "react";
import { AddTransactionDropdownMenu } from "@/components/add-transaction-dropdown-menu";
import { AddEditIncomeExpenseDialog } from "@/features/income-expense/components/add-edit-income-expense-dialog";
import { useSerialNumbers } from "@/features/transaction/queries-mutations";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import { useIncrementSerialNumber } from "@/hooks/use-increment-serial-number";

function DashboardQuickActions() {
  const isPersonalFinance = useBusinessStore(
    (state) => state.business.isPersonalFinance
  );

  return (
    <Fragment>
      {isPersonalFinance ? (
        <Fragment>
          <AddEditIncomeExpenseDialogWrapper type="expense">
            <Button size="2" intent="secondary" iconStart={PlusIcon}>
              Add Expense
            </Button>
          </AddEditIncomeExpenseDialogWrapper>
          <AddEditIncomeExpenseDialogWrapper type="income">
            <Button size="2" iconStart={PlusIcon}>
              Add Income
            </Button>
          </AddEditIncomeExpenseDialogWrapper>
        </Fragment>
      ) : (
        <Fragment>
          <ButtonLink
            href="/sales-invoices/create-sales"
            size="2"
            iconStart={PlusIcon}
          >
            Add Sales
          </ButtonLink>
          <ButtonLink
            href="/sales-invoices/create-sales"
            intent="blue"
            size="2"
            iconStart={PlusIcon}
          >
            Add Purchase
          </ButtonLink>
        </Fragment>
      )}

      <AddTransactionDropdownMenu
        hideExpense={isPersonalFinance}
        hideIncome={isPersonalFinance}
        hideSales={!isPersonalFinance}
        hidePurchase={!isPersonalFinance}
      >
        <Button size="2" intent="outline" iconStart={UnfoldIcon}>
          Add More
        </Button>
      </AddTransactionDropdownMenu>
    </Fragment>
  );
}

function AddEditIncomeExpenseDialogWrapper({ type, children }) {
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
      isSerialLoading={isSerialFetching || isSerialLoading}
      paymentMethods={paymentAccounts}
      prevSerialNumber={prevSerialNumber}
    >
      {children}
    </AddEditIncomeExpenseDialog>
  );
}

export { DashboardQuickActions };
