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
  togglePaymentDialog,
  handleDialogItemOpenChange,
}) => {
  const [showPrefixDialog, setShowPrefixDialog] = useState(false);
  const openPrefixDialog = () => {
    togglePaymentDialog();
    setShowPrefixDialog(true);
    handleDialogItemOpenChange && handleDialogItemOpenChange(!showPrefixDialog);
  };

  const onPrefixClose = () => {
    setShowPrefixDialog(false);
  };
  return (
    <>
      <Dialog open={showPaymentDialog} onOpenChange={togglePaymentDialog}>
        <PaymentDialogContent title={`${mode} ${type}`}>
          <PaymentForm openPrefixDialog={openPrefixDialog} type={type} />
        </PaymentDialogContent>
      </Dialog>
      <Dialog open={showPrefixDialog} onOpenChange={onPrefixClose}>
        <PrefixDialogContent
          title="Add Prefix"
          leadingNode={
            <IconButton
              intent="ghost"
              label="Back to Payment In"
              size="1"
              onClick={() => {
                setShowPrefixDialog(false);
                togglePaymentDialog();
                handleDialogItemOpenChange &&
                  handleDialogItemOpenChange(!showPrefixDialog);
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
