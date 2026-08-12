import mixpanel from "@/lib/mixpanel";
import { PlusIcon, UnfoldIcon } from "@/components/icons";
import { Button, ButtonLink } from "@/components/ui/button";
import { useBusinessStore } from "@/stores/business";
import { Fragment } from "react";
import { DialogTrigger } from "@/components/ui/dialog";
import { AddTransactionDropdownMenu } from "@/components/add-transaction-dropdown-menu";
import { AddEditIncomeExpenseDialogWrapper } from "@/features/income-expense/components/add-edit-income-expense-dialog";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { useTranslation } from "@/lib/next-i18next";

function DashboardQuickActions({ privacyMode }) {
  const { t } = useTranslation();
  const isPersonalFinance = useBusinessStore(
    (state) => state.business.isPersonalFinance,
  );
  const isPermissionCreateSale = useStaffPermissionCheck("create_sale");
  const isPermissionCreatePurchase = useStaffPermissionCheck("create_purchase");
  const isPermissionCreateIncomeExpense = useStaffPermissionCheck(
    "create_income_expense",
  );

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
                {t("addExpense")}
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
                {t("addIncome")}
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
              {t(privacyMode ? "sales" : "addSales")}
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
              {t(privacyMode ? "purchase" : "addPurchase")}
            </ButtonLink>
          )}
        </Fragment>
      )}

      {(isPermissionCreateSale ||
        isPermissionCreatePurchase ||
        isPermissionCreateIncomeExpense) && (
        <AddTransactionDropdownMenu
          hideExpense={isPersonalFinance}
          hideIncome={isPersonalFinance}
          hideSales={!isPersonalFinance}
          hidePurchase={!isPersonalFinance}
        >
          <Button size="2" intent="outline" iconStart={UnfoldIcon}>
            {t(privacyMode ? "more" : "addMore")}
          </Button>
        </AddTransactionDropdownMenu>
      )}
    </Fragment>
  );
}

export { DashboardQuickActions };
