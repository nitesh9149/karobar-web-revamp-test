"use client";
import { Dialog } from "@/components/ui/dialog";
import { PaymentDialogContent, PaymentForm } from "./payment-form";
import { PrefixDialogContent, PrefixForm } from "./prefix-form";
import { IconButton } from "@/components/ui/icon-button";
import { ChevronLeft } from "@/components/icons";
import { useState } from "react";

export const PaymentDialogs = ({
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
        <PaymentDialogContent title={`${mode} ${type}`}>
          <PaymentForm
            closePaymentInDialog={togglePaymentDialogDialog}
            openPrefixDialog={openPrefixDialog}
            type={type}
          />
        </PaymentDialogContent>
      </Dialog>
      <Dialog open={showPrefixDialog} onOpenChange={onPrefixClose}>
        <PrefixDialogContent
          title="Add Prefix"
          leadingNode={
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
          }
        >
          <PrefixForm onClose={onPrefixClose} />
        </PrefixDialogContent>
      </Dialog>
    </>
  );
};
