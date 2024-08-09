import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import {
  PAYMENT_TYPE_TITLE,
  PaymentDialogContent,
  PaymentForm,
  PaymentFormSkeleton,
} from "./payment-form";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "@/components/icons";
import { useSerialNumbers } from "@/features/transaction/queries-mutations";
import { useIncrementSerialNumber } from "@/hooks/use-increment-serial-number";

const AddPaymentDialog = ({
  type,
  paymentDetails,
  paymentMethods,
  removeSaveAndNew = false,
}) => {
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const { data, isLoading, isFetching } = useSerialNumbers();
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
          {isLoading || isFetching ? (
            <PaymentFormSkeleton />
          ) : (
            <PaymentForm
              paymentDetails={paymentDetails || null}
              paymentMethods={paymentMethods}
              closeDialog={() => setShowPaymentDialog(false)}
              removeSaveAndNew={removeSaveAndNew}
              serialNumber={serialNumber}
              serialNumbers={data}
            />
          )}
        </PaymentDialogContent>
      </Dialog>
    </>
  );
};

export { AddPaymentDialog };
