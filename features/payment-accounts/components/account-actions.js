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
import { useBusinessStore } from "@/stores/business";
import { useShallow } from "zustand/react/shallow";
import { snakeToCamelCase } from "@/utils";

const AccountActions = ({ canDelete, isDetailLoading, type }) => {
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
            Adjust Balance
          </Button>
        </AdjustBalanceDropdownMenu>
      )}
    </div>
  );
};

function AdjustBalanceDropdownMenu({ children }) {
  const { toast } = useToast();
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
              Add Money
            </DropdownMenuItem>
          </DialogTrigger>

          <BalanceDialogContent title="Adjust Balance">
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
              Reduce Money
            </DropdownMenuItem>
          </DialogTrigger>
          <BalanceDialogContent title="Adjust Balance">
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
                    description:
                      "You need to add another account to transfer money",
                  });
                }
              }}
            >
              <DropdownMenuIcon>
                <SwapIcon className="rotate-90" />
              </DropdownMenuIcon>
              Transfer Money
            </DropdownMenuItem>
          </DialogTrigger>
          <BalanceDialogContent title="Transfer Balance">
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
  const paymentAccountDetailQuery = usePaymentAccountDetail();
  const [isAccountDialogOpen, setIsAccountDialogOpen] = useState(false);

  return (
    <Dialog open={isAccountDialogOpen} onOpenChange={setIsAccountDialogOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <DialogTrigger asChild>{children}</DialogTrigger>
        </TooltipTrigger>
        <TooltipContent title="Edit Account" />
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
        toast({
          title: "Account deleted successfully",
        });
        router.push("/manage-account");
        setOpen(false);
      },
      onError: (error) => {
        toast({
          intent: "destructiveOutline",
          title: error?.response?.data?.detail ?? "Something went wrong!!",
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
        <TooltipContent title="Delete Account" />
      </Tooltip>
      <AlertDialogContentBasic
        title={
          canDelete ? "Delete Payment Account" : "Unable to Delete Account"
        }
        description={
          canDelete
            ? "Are you sure you want to delete this payment account? This action cannot be undone."
            : "This account can't be deleted as there are still transactions associated with this account. Please transfer or remove the transactions in this account to delete it"
        }
      >
        <AlertDialogFooter>
          <AlertDialogCancel asChild>
            <Button intent="outline" size="2">
              {canDelete ? "No, Keep" : "Ok, Got it"}
            </Button>
          </AlertDialogCancel>
          {canDelete && (
            <ButtonWithLoader
              size="2"
              intent="danger"
              disabledAndLoading={isPending}
              onClick={() => deletePaymentAccountFn()}
            >
              Yes, Delete
            </ButtonWithLoader>
          )}
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </AlertDialog>
  );
}

export { AccountActions };
