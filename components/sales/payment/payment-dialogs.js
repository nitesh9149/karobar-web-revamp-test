import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import {
  PAYMENT_TYPE_TITLE,
  PaymentDialogContent,
  PaymentForm,
} from "./payment-form";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "@/components/icons";
import { incrementSerialNumber } from "@/utils";
import { useSerialNumbers } from "@/features/transaction/queries-mutations";
import { useIncrementSerialNumber } from "@/hooks/use-increment-serial-number";

const AddPaymentDialog = ({
  type,
  paymentDetails,
  paymentMethods,
  removeSaveAndNew = false,
}) => {
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const { data } = useSerialNumbers();
  const serialNumber = useIncrementSerialNumber({ data, type });

  return (
    <>
      <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
        <DialogTrigger asChild>
          <Button size="2" iconStart={PlusIcon}>
            Add {PAYMENT_TYPE_TITLE[type]}
          </Button>
        </DialogTrigger>

        <PaymentDialogContent type={type}>
          <PaymentForm
            serialNumber={serialNumber}
            paymentDetails={paymentDetails || null}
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
