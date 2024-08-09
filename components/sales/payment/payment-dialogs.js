import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import {
  PAYMENT_TYPE_TITLE,
  PaymentDialogContent,
  PaymentForm,
} from "./payment-form";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "@/components/icons";
import { useSerialNumbers } from "@/features/transaction/queries-mutations";
import { useIncrementSerialNumber } from "@/hooks/use-increment-serial-number";
import {
  FormInputSkeleton,
  FormSkeletonWrapper,
  ImageUploadSkeleton,
  SkeletonSeparator,
} from "../transactions-form-skeletons";

const AddPaymentDialog = ({
  type,
  paymentDetails,
  paymentMethods,
  removeSaveAndNew = false,
}) => {
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const { data, isLoading, isFetching } = useSerialNumbers();
  const serialNumber = useIncrementSerialNumber(data, type);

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
              serialNumber={serialNumber}
              paymentDetails={paymentDetails || null}
              paymentMethods={paymentMethods}
              closeDialog={() => setShowPaymentDialog(false)}
              removeSaveAndNew={removeSaveAndNew}
            />
          )}
        </PaymentDialogContent>
      </Dialog>
    </>
  );
};

const PaymentFormSkeleton = () => {
  return (
    <FormSkeletonWrapper>
      <div className="grid grid-cols-2 gap-6">
        <FormInputSkeleton />
        <FormInputSkeleton />
      </div>
      <FormInputSkeleton />
      <SkeletonSeparator />
      <div className="grid grid-cols-2 gap-6">
        <FormInputSkeleton />
        <FormInputSkeleton />
      </div>
      <SkeletonSeparator />
      <FormInputSkeleton />
      <ImageUploadSkeleton />
    </FormSkeletonWrapper>
  );
};

export { AddPaymentDialog };
