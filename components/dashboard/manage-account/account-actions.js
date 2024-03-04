"use client";
import {
  EditIcon,
  MinusIcon,
  PlusIcon,
  SwapIcon,
  TrashIcon,
} from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import React, { useState } from "react";
import { BalanceDialogContent, BalanceForm } from "./balance-form";
import { IconButton } from "@/components/ui/icon-button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  AddAccountDialogContent,
  AddAccountForm,
} from "@/components/add-account-form";

export const AccountActions = ({ type }) => {
  const [isAddMoneyDialogOpen, setAddMoneyDialogOpen] = useState(false);
  const [isReduceMoneyDialogOpen, setReduceMoneyDialogOpen] = useState(false);
  const [isTransferMoneyDialogOpen, setTransferMoneyDialogOpen] =
    useState(false);
  return (
    <div className="flex gap-2">
      {type !== "cash" && (
        <>
          <Dialog>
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
            <AddAccountDialogContent title="Edit Account">
              <AddAccountForm />
            </AddAccountDialogContent>
          </Dialog>
          <AlertDialog>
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
            <AlertDialogContent>
              <AlertDialogTitle>Unable to Delete Account</AlertDialogTitle>
              <AlertDialogDescription>
                This account cannot be deleted as there is still transaction
                available. Please transfer or reduce the amount to zero before
                attempting to delete the account.
              </AlertDialogDescription>
              <AlertDialogFooter>
                <AlertDialogCancel asChild>
                  <Button intent="outline" size="2">
                    Ok, Got it
                  </Button>
                </AlertDialogCancel>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </>
      )}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="2" iconStart={SwapIcon}>
            Adjust Balance
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => setAddMoneyDialogOpen(true)}>
            <span className="pr-2" aria-hidden>
              <PlusIcon />
            </span>
            Add Money
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => setReduceMoneyDialogOpen(true)}
            intent="error"
          >
            <span className="pr-2" aria-hidden>
              <MinusIcon />
            </span>
            Reduce Money
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setTransferMoneyDialogOpen(true)}>
            <span className="pr-2" aria-hidden>
              <SwapIcon />
            </span>
            Transfer Money
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Dialog open={isAddMoneyDialogOpen} onOpenChange={setAddMoneyDialogOpen}>
        <BalanceDialogContent title="Adjust Balance">
          <BalanceForm selectType="addMoney" />
        </BalanceDialogContent>
      </Dialog>
      <Dialog
        open={isReduceMoneyDialogOpen}
        onOpenChange={setReduceMoneyDialogOpen}
      >
        <BalanceDialogContent title="Adjust Balance">
          <BalanceForm selectType="reduceMoney" />
        </BalanceDialogContent>
      </Dialog>
      <Dialog
        open={isTransferMoneyDialogOpen}
        onOpenChange={setTransferMoneyDialogOpen}
      >
        <BalanceDialogContent title="Transfer Balance">
          <BalanceForm type="transfer" />
        </BalanceDialogContent>
      </Dialog>
    </div>
  );
};
