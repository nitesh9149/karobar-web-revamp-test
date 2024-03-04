import { EditIcon, SwapIcon, TrashIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import React from "react";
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

export const AccountActions = () => {
  return (
    <div className="flex gap-2">
      <IconButton intent="neutralOutline" label="Edit Acccount">
        <EditIcon />
      </IconButton>
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <IconButton
            intent="neutralOutline"
            className="text-icon-error hover:text-icon-error"
            label="Delete Acccount"
          >
            <TrashIcon />
          </IconButton>
        </AlertDialogTrigger>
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
      <Dialog>
        <DialogTrigger asChild>
          <Button size="2" iconStart={SwapIcon}>
            Adjust Balance
          </Button>
        </DialogTrigger>
        <BalanceDialogContent title="Adjust Balance">
          <BalanceForm type="adjust" />
        </BalanceDialogContent>
      </Dialog>
    </div>
  );
};
