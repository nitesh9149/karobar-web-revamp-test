"use client";
import { ChevronLeft } from "@/components/icons";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { IconButton } from "@/components/ui/icon-button";
import React, { useState } from "react";
import { PrefixForm } from "./prefix-form";
import { PaymentInForm } from "./payment-in-form";

export const PaymentInDialogs = ({
  mode = "Add",
  type = "Payment In",
  showPaymentDialog,
  togglePaymentDialogDialog,
}) => {
  const [showPrefixDialog, setShowPrefixDialog] = useState(false);
  const openPrefixDialog = () => {
    togglePaymentDialogDialog();
    setShowPrefixDialog(true);
  };

  const onPrefixClose = () => {
    setShowPrefixDialog(false);
  };
  return (
    <>
      <Dialog open={showPaymentDialog} onOpenChange={togglePaymentDialogDialog}>
        <DialogTrigger asChild></DialogTrigger>
        <DialogContent className="py-2 px-0 w-4/5 lg:max-w-xl">
          <DialogHeader className="px-6 py-3 border-b-2 border-b-soft">
            <DialogTitle>
              {mode} {type}
            </DialogTitle>
          </DialogHeader>
          <PaymentInForm
            closePaymentInDialog={() => togglePaymentDialogDialog()}
            openPrefixDialog={openPrefixDialog}
            type={type}
          />
        </DialogContent>
      </Dialog>
      <Dialog open={showPrefixDialog} onOpenChange={onPrefixClose}>
        <DialogContent className="p-0 max-w-md">
          <DialogHeader className="flex-row md:flex-row items-center gap-2 py-3 px-6 border-b-2 border-b-soft">
            <IconButton
              intent="ghost"
              label="Back to Payment In"
              onClick={() => {
                setShowPrefixDialog(false);
                togglePaymentDialogDialog();
              }}
            >
              <ChevronLeft />
            </IconButton>
            <DialogTitle>Add Prefix</DialogTitle>
          </DialogHeader>
          <PrefixForm onClose={onPrefixClose} />
        </DialogContent>
      </Dialog>
    </>
  );
};
