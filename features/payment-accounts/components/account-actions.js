import {
  EditIcon,
  MinusIcon,
  PlusIcon,
  SwapIcon,
  TrashIcon,
} from "@/components/icons";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import React, { useState } from "react";
import {
  AddOrReduceBalanceForm,
  BalanceDialogContent,
  TransferBalanceForm,
} from "./balance-form";
import { IconButton } from "@/components/ui/icon-button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useDialogWithDropdown } from "@/hooks/use-dialog-with-dropdown";
import { useRouter } from "next/router";
import { useToast } from "@/hooks/use-toast";
import {
  usePaymentAccounts,
  usePaymentAccountDetail,
  useDeletePaymentAccount,
} from "@/features/payment-accounts/queries-mutations";
import {
  AccountType,
  AddUpdateAccountForm,
  AddUpdateAccountDialogContent,
} from "./add-update-account-form";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { useTranslation } from "next-i18next";
import { useBusinessStore } from "@/stores/business";
import { useShallow } from "zustand/react/shallow";
import { snakeToCamelCase } from "@/utils";

const AccountActions = ({ canDelete, isDetailLoading, type }) => {
  const { t } = useTranslation();
  const isPermissionEditAccount = useStaffPermissionCheck("edit_account");
  const isPermissionDeleteAccount = useStaffPermissionCheck("delete_account");
  const isPermissionCreateTransactionAdjustment = useStaffPermissionCheck(
    "create_transaction_adjustment",
  );
  return (
    <div className="flex gap-2">
      {type !== AccountType.enum.cash && (
        <>
          {isPermissionEditAccount && (
            <EditPaymentAccountDialog>
              <IconButton disabled={isDetailLoading} intent="neutralOutline">
                <EditIcon />
              </IconButton>
            </EditPaymentAccountDialog>
          )}

          {isPermissionDeleteAccount && (
            <DeletePaymentAccountAlertDialog canDelete={canDelete}>
              <IconButton
                disabled={isDetailLoading}
                intent="neutralOutline"
                className="text-icon-error hover:text-icon-error"
              >
                <TrashIcon />
              </IconButton>
            </DeletePaymentAccountAlertDialog>
          )}
        </>
      )}

      {isPermissionCreateTransactionAdjustment && (
        <AdjustBalanceDropdownMenu>
          <Button disabled={isDetailLoading} size="2" iconStart={SwapIcon}>
            {t("adjustBalance")}
          </Button>
        </AdjustBalanceDropdownMenu>
      )}
    </div>
  );
};

function AdjustBalanceDropdownMenu({ children }) {
  const { toast } = useToast();
  const { t } = useTranslation();
  const { data: paymentAccounts } = usePaymentAccounts();
  const [addMoneyDialogOpen, setAddMoneyDialogOpen] = useState(false);
  const [reduceMoneyDialogOpen, setReduceMoneyDialogOpen] = useState(false);
  const [transferBalanceDialogOpen, setTransferBalanceDialogOpen] =
    useState(false);

  const {
    dialogOpen,
    dropdownOpen,
    handleDialogItemOpenChange,
    setDropdownOpen,
  } = useDialogWithDropdown();

  return (
    <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>

      <DropdownMenuContent align="end" hidden={dialogOpen}>
        <Dialog
          open={addMoneyDialogOpen}
          onOpenChange={(open) => {
            setAddMoneyDialogOpen(open);
            handleDialogItemOpenChange(open);
          }}
        >
          <DialogTrigger asChild>
            <DropdownMenuItem onSelect={(event) => event.preventDefault()}>
              <DropdownMenuIcon>
                <PlusIcon />
              </DropdownMenuIcon>
              {t("addMoney")}
            </DropdownMenuItem>
          </DialogTrigger>

          <BalanceDialogContent title={t("adjustBalance")}>
            <AddOrReduceBalanceForm
              adjustBalanceType="add-money"
              afterSuccess={() => {
                setDropdownOpen(false);
                handleDialogItemOpenChange(false);
                setAddMoneyDialogOpen(false);
              }}
            />
          </BalanceDialogContent>
        </Dialog>

        <Dialog
          open={reduceMoneyDialogOpen}
          onOpenChange={(open) => {
            setReduceMoneyDialogOpen(open);
            handleDialogItemOpenChange(open);
          }}
        >
          <DialogTrigger asChild>
            <DropdownMenuItem
              onSelect={(event) => event.preventDefault()}
              intent="error"
            >
              <DropdownMenuIcon>
                <MinusIcon />
              </DropdownMenuIcon>
              {t("reduceMoney")}
            </DropdownMenuItem>
          </DialogTrigger>
          <BalanceDialogContent title={t("adjustBalance")}>
            <AddOrReduceBalanceForm
              adjustBalanceType="reduce-money"
              afterSuccess={() => {
                setDropdownOpen(false);
                handleDialogItemOpenChange(false);
                setReduceMoneyDialogOpen(false);
              }}
            />
          </BalanceDialogContent>
        </Dialog>

        <DropdownMenuSeparator />

        <Dialog
          open={transferBalanceDialogOpen}
          onOpenChange={(open) => {
            if (paymentAccounts.length > 1) {
              setTransferBalanceDialogOpen(open);
              handleDialogItemOpenChange(open);
            }
          }}
        >
          <DialogTrigger asChild>
            <DropdownMenuItem
              onSelect={(event) => {
                if (paymentAccounts.length > 1) {
                  event.preventDefault();
                } else {
                  toast({
                    intent: "destructiveOutline",
                    title: "Transfer Disabled",
                    description: t("needAnotherAccountToTransferMoney"),
                  });
                }
              }}
            >
              <DropdownMenuIcon>
                <SwapIcon className="rotate-90" />
              </DropdownMenuIcon>
              {t("transferMoney")}
            </DropdownMenuItem>
          </DialogTrigger>
          <BalanceDialogContent title={t("transferBalance")}>
            <TransferBalanceForm
              afterSuccess={() => {
                setDropdownOpen(false);
                handleDialogItemOpenChange(false);
                setTransferBalanceDialogOpen(false);
              }}
            />
          </BalanceDialogContent>
        </Dialog>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function EditPaymentAccountDialog({ children }) {
  const { t } = useTranslation();
  const [isAccountDialogOpen, setIsAccountDialogOpen] = useState(false);
  const paymentAccountDetailQuery = usePaymentAccountDetail();

  return (
    <Dialog open={isAccountDialogOpen} onOpenChange={setIsAccountDialogOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <DialogTrigger asChild>{children}</DialogTrigger>
        </TooltipTrigger>
        <TooltipContent title={t("editAccount")} />
      </Tooltip>
      <AddUpdateAccountDialogContent editMode>
        <AddUpdateAccountForm
          detail={paymentAccountDetailQuery?.data}
          afterSuccess={() => setIsAccountDialogOpen(false)}
        />
      </AddUpdateAccountDialogContent>
    </Dialog>
  );
}

function DeletePaymentAccountAlertDialog({ canDelete, children }) {
  const router = useRouter();
  const { toast } = useToast();
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  const { invoiceSettings, updateInvoiceSettings } = useBusinessStore(
    useShallow((state) => ({
      invoiceSettings: state.settings.invoiceSettings,
      updateInvoiceSettings: state.updateInvoiceSettings,
    })),
  );
  const accountId = router.query.id;

  const { mutate: deletePaymentAccountFn, isPending } = useDeletePaymentAccount(
    {
      onSuccess() {
        // Check if the deleted account is the default account and if it is, reset the default account
        if (invoiceSettings?.defaultAccount === accountId) {
          const mutateData = {
            default_account: "",
          };
          updateInvoiceSettings(snakeToCamelCase(mutateData));
        }

        toast({ title: t("deletedSuccessfully", { text: t("account") }) });
        router.push("/manage-account");
        setOpen(false);
      },
      onError: (error) => {
        toast({
          intent: "destructiveOutline",
          title: error?.response?.data?.detail ?? t("somethingWentWrong"),
        });
      },
    },
  );

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
        </TooltipTrigger>
        <TooltipContent title={t("deleteAccount")} />
      </Tooltip>
      <AlertDialogContentBasic
        title={
          canDelete ? t("deletePaymentAccount") : t("unableToDeleteAccount")
        }
        description={
          canDelete
            ? t("deletePaymentAccountConfirm")
            : t("accountCannotBeDeletedDesc")
        }
      >
        <AlertDialogFooter>
          <AlertDialogCancel asChild>
            <Button intent="outline" size="2">
              {t(canDelete ? "noKeep" : "okayGotIt")}
            </Button>
          </AlertDialogCancel>
          {canDelete && (
            <ButtonWithLoader
              size="2"
              intent="danger"
              disabledAndLoading={isPending}
              onClick={() => deletePaymentAccountFn()}
            >
              {t("yesDelete")}
            </ButtonWithLoader>
          )}
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </AlertDialog>
  );
}

export { AccountActions };
