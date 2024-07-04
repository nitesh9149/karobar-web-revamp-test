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
  AlertDialogLoader,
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
import {
  AccountType,
  AddUpdateAccountDialogContent,
  AddUpdateAccountForm,
} from "../add-update-account-form";
import { useRouter } from "next/router";
import {
  useDeletePaymentAccount,
  usePaymentAccountDetail,
} from "@/query-mutations/payment";
import { useTransactions } from "@/query-mutations/transactions";
import { useToast } from "@/hooks/use-toast";

export const AccountActions = ({ isDetailLoading, type }) => {
  return (
    <div className="flex gap-2">
      {type !== AccountType.enum.cash && (
        <>
          <EditPaymentAccountDialog>
            <IconButton disabled={isDetailLoading} intent="neutralOutline">
              <EditIcon />
            </IconButton>
          </EditPaymentAccountDialog>

          <DeletePaymentAccountAlertDialog>
            <IconButton
              disabled={isDetailLoading}
              intent="neutralOutline"
              className="text-icon-error hover:text-icon-error"
            >
              <TrashIcon />
            </IconButton>
          </DeletePaymentAccountAlertDialog>
        </>
      )}

      <AdjustBalanceDropdownMenu>
        <Button disabled={isDetailLoading} size="2" iconStart={SwapIcon}>
          Adjust Balance
        </Button>
      </AdjustBalanceDropdownMenu>
    </div>
  );
};

function AdjustBalanceDropdownMenu({ children }) {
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
            setTransferBalanceDialogOpen(open);
            handleDialogItemOpenChange(open);
          }}
        >
          <DialogTrigger asChild>
            <DropdownMenuItem onSelect={(event) => event.preventDefault()}>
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
      <AddUpdateAccountDialogContent mode="edit">
        <AddUpdateAccountForm
          detail={paymentAccountDetailQuery?.data}
          afterSuccess={() => setIsAccountDialogOpen(false)}
        />
      </AddUpdateAccountDialogContent>
    </Dialog>
  );
}

function DeletePaymentAccountAlertDialog({ children }) {
  const router = useRouter();
  const accountId = useRouter().query.id;
  const { toast } = useToast();
  const [open, setOpen] = useState(false);

  const { data, isLoading } = useTransactions(
    { from_account: accountId },
    { select: (data) => data.pages[0].count }
  );

  const { mutate: deletePaymentAccountFn, isPending } = useDeletePaymentAccount(
    {
      onSuccess() {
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
    }
  );

  const isDeletable = data === 0;
  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
        </TooltipTrigger>
        <TooltipContent title="Delete Account" />
      </Tooltip>
      {isLoading ? (
        <AlertDialogLoader>Checking Account. Please wait...</AlertDialogLoader>
      ) : (
        <AlertDialogContentBasic
          title={
            isDeletable ? "Delete Payment Account" : "Unable to Delete Account"
          }
          description={
            isDeletable
              ? "Are you sure you want to delete this payment account? This action cannot be undone."
              : "This account cannot be deleted as there is still transaction available. Please transfer or reduce the amount to zero before attempting to delete the account."
          }
        >
          <AlertDialogFooter>
            <AlertDialogCancel asChild>
              <Button intent="outline" size="2">
                {isDeletable ? "No, Keep" : "Ok, Got it"}
              </Button>
            </AlertDialogCancel>
            {isDeletable && (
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
      )}
    </AlertDialog>
  );
}
