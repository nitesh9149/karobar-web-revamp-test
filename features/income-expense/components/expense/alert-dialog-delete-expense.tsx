import { useRouter } from "next/router";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button, ButtonWithLoader } from "@/components/ui/button";

import { useDeletePartyWiseExpense } from "@/features/income-expense/queries-mutations";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "@/lib/next-i18next";
import { EXPENSE_LIST_LINK } from "./constants";

const AlertDialogDeleteExpense = ({ idx }) => {
  const router = useRouter();
  const { toast } = useToast();
  const { t } = useTranslation();

  const isPermissionDeleteIncomeExpense = useStaffPermissionCheck(
    "delete_income_expense",
  );

  const { isPending, mutate } = useDeletePartyWiseExpense({
    onSuccess() {
      toast({
        intent: "successOutline",
        title: t("deletedSuccessfully", { text: t("expense") }),
      });
      router.push(EXPENSE_LIST_LINK);
    },
  });

  if (!isPermissionDeleteIncomeExpense) return <div></div>;

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <ButtonWithLoader
          intent="dangerOutline"
          className="border-error-solid hover:bg-fill-error hover:text-white"
        >
          {t("delete")}
        </ButtonWithLoader>
      </AlertDialogTrigger>
      <AlertDialogContentBasic
        className="max-w-[432px]"
        title={t("deleteItemFill", { text: t("expense") })}
        description={t("deleteItemConfirmFill", { text: t("expense") })}
      >
        <AlertDialogFooter>
          <ButtonWithLoader
            disabledAndLoading={isPending}
            onClick={() => mutate(idx)}
            size="2"
            intent="outline"
          >
            {t("yesDelete")}
          </ButtonWithLoader>
          <AlertDialogCancel asChild>
            <Button size="2" intent="danger">
              {t("cancel")}
            </Button>
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </AlertDialog>
  );
};

export { AlertDialogDeleteExpense };
