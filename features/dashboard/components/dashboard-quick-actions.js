import mixpanel from "@/lib/mixpanel";
import { PlusIcon, UnfoldIcon } from "@/components/icons";
import { Button, ButtonLink } from "@/components/ui/button";
import { useBusinessStore } from "@/stores/business";
import { Fragment } from "react";
import { DialogTrigger } from "@/components/ui/dialog";
import { AddTransactionDropdownMenu } from "@/components/add-transaction-dropdown-menu";
import { AddEditIncomeExpenseDialogWrapper } from "@/features/income-expense/components/add-edit-income-expense-dialog";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";

function DashboardQuickActions({ privacyMode }) {
  const isPersonalFinance = useBusinessStore(
    (state) => state.business.isPersonalFinance,
  );
  const isPermissionCreateSale = useStaffPermissionCheck("create_sale");
  const isPermissionCreatePurchase = useStaffPermissionCheck("create_purchase");
  const addText = !privacyMode && "Add";
  return (
    <Fragment>
      {isPersonalFinance ? (
        <Fragment>
          <AddEditIncomeExpenseDialogWrapper type="expense">
            <DialogTrigger asChild>
              <Button
                size="2"
                intent="secondary"
                iconStart={PlusIcon}
                onClick={() => {
                  mixpanel.trackTransactionCTA({
                    type: "expense",
                    isBtn: true,
                  });
                }}
              >
                Add Expense
              </Button>
            </DialogTrigger>
          </AddEditIncomeExpenseDialogWrapper>
          <AddEditIncomeExpenseDialogWrapper type="income">
            <DialogTrigger asChild>
              <Button
                size="2"
                iconStart={PlusIcon}
                onClick={() => {
                  mixpanel.trackTransactionCTA({ type: "income", isBtn: true });
                }}
              >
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
              onClick={() => {
                mixpanel.trackTransactionCTA({ type: "sale", isBtn: true });
              }}
            >
              {addText} Sales
            </ButtonLink>
          )}
          {isPermissionCreatePurchase && (
            <ButtonLink
              size="2"
              intent="blue"
              iconStart={PlusIcon}
              href="/purchase/create"
              onClick={() => {
                mixpanel.trackTransactionCTA({ type: "purchase", isBtn: true });
              }}
            >
              {addText} Purchase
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
          {addText} More
        </Button>
      </AddTransactionDropdownMenu>
    </Fragment>
  );
}

export { DashboardQuickActions };
