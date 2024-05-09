"use client";
import { Dialog } from "@/components/ui/dialog";
import { PaymentDialogContent, PaymentForm } from "./payment-form";
import { PrefixDialogContent, PrefixForm } from "./prefix-form";
import { IconButton } from "@/components/ui/icon-button";
import { ChevronLeft } from "@/components/icons";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getSerialNumbers } from "@/services/transactions";

export const PaymentDialogs = ({
  mode = "Add",
  type = "Payment In",
  paymentDetails,
  showPaymentDialog,
  togglePaymentDialog,
  handleDialogItemOpenChange,
}) => {
  const [showPrefixDialog, setShowPrefixDialog] = useState(false);
  const [prefix, setPrefix] = useState({ prefix: "", serial: "" });

  const { data: serialNumber } = useQuery({
    queryKey: ["serial", "numbers"],
    staleTime: Infinity,
    queryFn: getSerialNumbers,
  });

  const paymentSerialNumber = serialNumber?.meta["payment-in"].split("/");

  useEffect(() => {
    setPrefix({
      prefix: paymentSerialNumber?.[0],
      serial: paymentSerialNumber?.[1],
    });
  }, [paymentSerialNumber]);

  const openPrefixDialog = () => {
    togglePaymentDialog();
    setShowPrefixDialog(true);
    handleDialogItemOpenChange && handleDialogItemOpenChange(!showPrefixDialog);
  };

  const onPrefixClose = () => {
    setShowPrefixDialog(false);
    togglePaymentDialog();
  };

  const handlePrefixChange = (char, num) => {
    setPrefix({ prefix: char, serial: num });
  };

  return (
    <>
      <Dialog open={showPaymentDialog} onOpenChange={togglePaymentDialog}>
        <PaymentDialogContent title={`${mode} ${type}`}>
          <PaymentForm
            prefix={prefix.prefix ?? "" + prefix.serial ?? ""}
            openPrefixDialog={openPrefixDialog}
            type={type}
            mode={mode}
            paymentDetails={paymentDetails}
            closeDialog={() => togglePaymentDialog()}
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
              onClick={onPrefixClose}
            >
              <ChevronLeft />
            </IconButton>
          }
        >
          <PrefixForm
            prefix={prefix}
            onClose={onPrefixClose}
            handlePrefixChange={handlePrefixChange}
          />
        </PrefixDialogContent>
      </Dialog>
    </>
  );
};
