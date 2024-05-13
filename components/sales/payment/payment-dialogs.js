"use client";
import { Dialog } from "@/components/ui/dialog";
import { PaymentDialogContent, PaymentForm } from "./payment-form";
import { useToggle } from "@/hooks/use-toggle";
import { useSerialNumbers } from "@/query-mutations/transactions";

function incrementSerialNumber(inputString) {
  if (!inputString) return "";
  const splitNumbers = inputString.split("/");

  // If there is only one part, meaning no "/", just increment the number
  if (splitNumbers.length === 1) {
    const number = parseInt(splitNumbers[0]);
    return (number + 1).toString();
  }

  // If there is a "/", increment the number after the "/"
  const number = parseInt(splitNumbers[1]);
  splitNumbers[1] = (number + 1).toString();

  // Join the parts back together with "/"
  return splitNumbers.join("/");
}

export const PaymentDialogs = ({
  mode = "Add",
  type = "Payment In",
  paymentDetails,
  showPaymentDialog,
  togglePaymentDialog,
}) => {
  const [showPrefixDialog, togglePrefixDialog] = useToggle(false);
  const { data: prevSerialNumber } = useSerialNumbers();
  const serialNumber = incrementSerialNumber(
    prevSerialNumber?.[type === "Payment In" ? "payment-in" : "payment-out"]
  );

  return (
    <>
      <Dialog open={showPaymentDialog} onOpenChange={togglePaymentDialog}>
        <PaymentDialogContent
          title={`${mode} ${type}`}
          hidden={showPrefixDialog}
        >
          <PaymentForm
            serialNumber={
              mode === "Add" ? serialNumber : paymentDetails?.number
            }
            type={type}
            mode={mode}
            showPrefixDialog={showPrefixDialog}
            togglePrefixDialog={togglePrefixDialog}
            paymentDetails={mode === "Add" ? null : paymentDetails}
            closeDialog={togglePaymentDialog}
          />
        </PaymentDialogContent>
      </Dialog>
    </>
  );
};
