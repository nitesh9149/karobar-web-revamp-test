import { PlusIcon, UnfoldIcon } from "@/components/icons";
import { Button, ButtonLink } from "@/components/ui/button";
import { useBusinessStore } from "@/stores/business";
import { Fragment } from "react";
import { AddTransactionDropdownMenu } from "@/components/add-transaction-dropdown-menu";
import { AddEditIncomeExpenseDialogWrapper } from "@/features/income-expense/components/add-edit-income-expense-dialog";
import { DialogTrigger } from "@/components/ui/dialog";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";

function DashboardQuickActions() {
  const isPersonalFinance = useBusinessStore(
    (state) => state.business.isPersonalFinance
  );
  const isPermissionCreateSale = useStaffPermissionCheck("create_sale");

  const isPermissionCreatePurchase = useStaffPermissionCheck("create_purchase");

  return (
    <Fragment>
      {isPersonalFinance ? (
        <Fragment>
          <AddEditIncomeExpenseDialogWrapper type="expense">
            <DialogTrigger asChild>
              <Button size="2" intent="secondary" iconStart={PlusIcon}>
                Add Expense
              </Button>
            </DialogTrigger>
          </AddEditIncomeExpenseDialogWrapper>
          <AddEditIncomeExpenseDialogWrapper type="income">
            <DialogTrigger asChild>
              <Button size="2" iconStart={PlusIcon}>
                Add Income
              </Button>
            </DialogTrigger>
          </AddEditIncomeExpenseDialogWrapper>
        </Fragment>
      ) : (
        <Fragment>
          {isPermissionCreateSale && (
            <ButtonLink
              size="2"
              iconStart={PlusIcon}
              href="/sales-invoices/create"
            >
              Add Sales
            </ButtonLink>
          )}
          {isPermissionCreatePurchase && (
            <ButtonLink
              size="2"
              intent="blue"
              iconStart={PlusIcon}
              href="/purchase/create"
            >
              Add Purchase
            </ButtonLink>
          )}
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

export { DashboardQuickActions };
