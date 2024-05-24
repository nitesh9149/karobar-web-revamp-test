"use client";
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
import { BalanceDialogContent, BalanceForm } from "./balance-form";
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
import { usePaymentAccountDetail } from "@/pages/manage-account/[id]";
import {
  AddUpdateAccountDialogContent,
  AddUpdateAccountForm,
} from "../add-update-account-form";
import { useMutation } from "@tanstack/react-query";
import { authAxios } from "@/lib/axios";
import { useRouter } from "next/router";

export const AccountActions = ({ type }) => {
  const [isAddMoneyDialogOpen, setAddMoneyDialogOpen] = useState(false);
  const [isReduceMoneyDialogOpen, setReduceMoneyDialogOpen] = useState(false);
  const [isAccountUpdateDialogOpen, setIsAccountDialogOpen] = useState(false);

  const {
    dialogOpen,
    dropdownOpen,
    handleDialogItemOpenChange,
    setDropdownOpen,
  } = useDialogWithDropdown();

  const [isTransferMoneyDialogOpen, setTransferMoneyDialogOpen] =
    useState(false);

  const paymentAccountDetailQuery = usePaymentAccountDetail();

  return (
    <div className="flex gap-2">
      {type !== "cash" && (
        <>
          <Dialog
            open={isAccountUpdateDialogOpen}
            onOpenChange={setIsAccountDialogOpen}
          >
            <Tooltip>
              <TooltipTrigger asChild>
                <DialogTrigger asChild>
                  <IconButton intent="neutralOutline">
                    <EditIcon />
                  </IconButton>
                </DialogTrigger>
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
          <DeleteAlertDialog />
        </>
      )}
      <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
        <DropdownMenuTrigger asChild>
          <Button size="2" iconStart={SwapIcon}>
            Adjust Balance
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" hidden={dialogOpen}>
          <Dialog onOpenChange={handleDialogItemOpenChange}>
            <DialogTrigger asChild>
              <DropdownMenuItem onSelect={(event) => event.preventDefault()}>
                <DropdownMenuIcon>
                  <PlusIcon />
                </DropdownMenuIcon>
                Add Money
              </DropdownMenuItem>
            </DialogTrigger>
            <BalanceDialogContent title="Adjust Balance">
              <BalanceForm selectType="addMoney" />
            </BalanceDialogContent>
          </Dialog>
          <Dialog onOpenChange={handleDialogItemOpenChange}>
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
              <BalanceForm selectType="reduceMoney" />
            </BalanceDialogContent>
          </Dialog>
          <DropdownMenuSeparator />
          <Dialog onOpenChange={handleDialogItemOpenChange}>
            <DialogTrigger asChild>
              <DropdownMenuItem onSelect={(event) => event.preventDefault()}>
                <DropdownMenuIcon>
                  <SwapIcon />
                </DropdownMenuIcon>
                Transfer Money
              </DropdownMenuItem>
            </DialogTrigger>
            <BalanceDialogContent title="Transfer Balance">
              <BalanceForm type="transfer" />
            </BalanceDialogContent>
          </Dialog>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

function deletePaymentAccount(accountId) {
  return async () => {
    const response = await authAxios.get(`/business-accounts/${accountId}/`);
    return response.data;
  };
}

function useDeletePaymentAccount({ onSuccess, onError }) {
  const accountId = useRouter().query.id;
  return useMutation({
    mutationFn: deletePaymentAccount(accountId),
    onSuccess(data) {
      onSuccess?.(data);
    },
    onError(error) {
      onError?.(error);
    },
  });
}

function DeleteAlertDialog() {
  let isDeletable = false;

  const [open, setOpen] = useState(false);
  const { mutate: deletePaymentAccountFn, isPending } = useDeletePaymentAccount(
    {
      onSuccess() {
        setOpen(false);
      },
    }
  );

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <AlertDialogTrigger asChild>
            <IconButton
              intent="neutralOutline"
              className="text-icon-error hover:text-icon-error"
            >
              <TrashIcon />
            </IconButton>
          </AlertDialogTrigger>
        </TooltipTrigger>
        <TooltipContent title="Delete Account" />
      </Tooltip>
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
    </AlertDialog>
  );
}
