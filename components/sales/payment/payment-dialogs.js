import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import {
  PAYMENT_TYPE_TITLE,
  PaymentDialogContent,
  PaymentForm,
} from "./payment-form";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "@/components/icons";
import { useIncrementSerialNumber } from "@/hooks/use-increment-serial-number";

const AddPaymentDialog = ({
  type,
  paymentDetails,
  paymentMethods,
  removeSaveAndNew = false,
  serialNumbers,
  isSerialLoading = false,
}) => {
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const serialNumber = useIncrementSerialNumber({ data: serialNumbers, type });
  return (
    <>
      <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
        <DialogTrigger asChild>
          <Button size="2" iconStart={PlusIcon}>
            Add {PAYMENT_TYPE_TITLE[type]}
          </Button>
        </DialogTrigger>
        <PaymentDialogContent type={type} isSerialLoading={isSerialLoading}>
          <PaymentForm
            paymentDetails={paymentDetails || null}
            paymentMethods={paymentMethods}
            closeDialog={() => setShowPaymentDialog(false)}
            removeSaveAndNew={removeSaveAndNew}
            serialNumber={serialNumber}
            serialNumbers={serialNumbers}
          />
        </PaymentDialogContent>
      </Dialog>
    </>
  );
};

export { AddPaymentDialog };
