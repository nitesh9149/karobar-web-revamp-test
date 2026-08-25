import mixpanel from "@/lib/mixpanel";
import { PageActions } from "@/components/ui/page";
import { AddEditIncomeExpenseDialog } from "./add-edit-income-expense-dialog";
import { Button, ButtonLink } from "@/components/ui/button";
import { DialogTrigger } from "@/components/ui/dialog";
import { PlusIcon } from "@/components/icons";
import { useTranslation } from "next-i18next";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { INCOME_EXPENSE_TYPE_TRANS_KEY_MAPPING } from "./add-edit-income-expense-form";
import { usePartyWiseExpenseEnabled } from "@/hooks/use-party-wise-expense-enabled";

function IncomeExpensePageAction({
  type,
  paymentMethods,
  isSerialLoading,
  prevSerialNumber,
}) {
  const { t } = useTranslation();
  const isPartyWiseExpenseEnabled = usePartyWiseExpenseEnabled();
  const isPermissionCreateIncomeExpense = useStaffPermissionCheck(
    "create_income_expense",
  );

  if (!isPermissionCreateIncomeExpense) return null;

  return (
    <PageActions className="max-[600px]:ml-auto max-[600px]:flex-row-reverse max-[600px]:flex-grow flex-row">
      {type === "expense" && isPartyWiseExpenseEnabled ? (
        <ButtonLink
          size="2"
          iconStart={PlusIcon}
          href="/expense/create"
          onClick={() => {
            mixpanel.trackTransactionCTA({ type, isBtn: true });
          }}
        >
          {t("addNewFill", {
            text: t(INCOME_EXPENSE_TYPE_TRANS_KEY_MAPPING[type]),
          })}
        </ButtonLink>
      ) : (
        <AddEditIncomeExpenseDialog
          type={type}
          isSerialLoading={isSerialLoading}
          paymentMethods={paymentMethods}
          prevSerialNumber={prevSerialNumber}
        >
          <DialogTrigger asChild>
            <Button
              size="2"
              iconStart={PlusIcon}
              onClick={() => {
                mixpanel.trackTransactionCTA({ type, isBtn: true });
              }}
            >
              {t("addNewFill", {
                text: t(INCOME_EXPENSE_TYPE_TRANS_KEY_MAPPING[type]),
              })}
            </Button>
          </DialogTrigger>
        </AddEditIncomeExpenseDialog>
      )}
    </PageActions>
  );
}
export { IncomeExpensePageAction };
