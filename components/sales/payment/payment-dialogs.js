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
    queryKey: ["serial", "numbers", type],
    staleTime: Infinity,
    queryFn: getSerialNumbers,
  });

  useEffect(() => {
    const paymentSerialNumber =
      serialNumber?.meta[
        type === "Payment In" ? "payment-in" : "payment-out"
      ]?.split("/");
    if (paymentSerialNumber?.length === 1) {
      setPrefix({
        prefix: "",
        serial: parseInt(paymentSerialNumber?.[0]) + 1,
      });
    } else {
      setPrefix({
        prefix: paymentSerialNumber?.[0],
        serial: parseInt(paymentSerialNumber?.[1]) + 1,
      });
    }
  }, [serialNumber, type]);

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
    setShowPrefixDialog(false);
  };

  return (
    <>
      <Dialog open={showPaymentDialog} onOpenChange={togglePaymentDialog}>
        <PaymentDialogContent title={`${mode} ${type}`}>
          <PaymentForm
            prefix={prefix}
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
          title={prefix.prefix ? "Change Receipt Number" : "Receipt Number"}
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
