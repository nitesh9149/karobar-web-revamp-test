import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { PaymentDialogContent, PaymentForm } from "./payment-form";
import { useSerialNumbers } from "@/query-mutations/transactions";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "@/components/icons";
import { incrementSerialNumber } from "@/utils";

const AddPaymentDialog = ({
  mode = "Add",
  type = "Payment In",
  paymentDetails,
  paymentMethods,
  removeSaveAndNew = false,
}) => {
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const { data } = useSerialNumbers();
  const prevSerialNumber =
    data?.[type === "Payment In" ? "payment-in" : "payment-out"] || "";
  const serialNumber = incrementSerialNumber(prevSerialNumber);

  return (
    <>
      <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
        <DialogTrigger asChild>
          <Button size="2" iconStart={PlusIcon}>
            Add {type}
          </Button>
        </DialogTrigger>

        <PaymentDialogContent title={`Add ${type}`}>
          <PaymentForm
            serialNumber={serialNumber}
            type={type}
            mode={mode}
            paymentDetails={mode === "Add" ? null : paymentDetails}
            paymentMethods={paymentMethods}
            closeDialog={() => setShowPaymentDialog(false)}
            removeSaveAndNew={removeSaveAndNew}
          />
        </PaymentDialogContent>
      </Dialog>
    </>
  );
};

export { AddPaymentDialog };
