"use client";
import { Dialog } from "@/components/ui/dialog";
import { PaymentDialogContent, PaymentForm } from "./payment-form";
import { useSerialNumbers } from "@/query-mutations/transactions";
import { useToggle } from "@/hooks/use-toggle";

const AddPaymentDialog = ({
  mode = "Add",
  type = "Payment In",
  paymentDetails,
}) => {
  const [showPaymentDialog, togglePaymentDialog] = useToggle();
  const { data: prevSerialNumber } = useSerialNumbers();
  const serialNumber = incrementSerialNumber(
    prevSerialNumber?.[type === "Payment In" ? "payment-in" : "payment-out"]
  );
  return (
    <>
      <Dialog open={showPaymentDialog} onOpenChange={togglePaymentDialog}>
        <PaymentDialogContent title={`${mode} ${type}`}>
          <PaymentForm
            serialNumber={serialNumber}
            type={type}
            mode={mode}
            paymentDetails={mode === "Add" ? null : paymentDetails}
            closeDialog={togglePaymentDialog}
          />
        </PaymentDialogContent>
      </Dialog>
    </>
  );
};

export { AddPaymentDialog };
