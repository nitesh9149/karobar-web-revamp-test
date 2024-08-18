import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import {
  PAYMENT_TYPE_TITLE,
  PaymentDialogContent,
  PaymentForm,
} from "./payment-form";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "@/components/icons";

const AddPaymentDialog = ({
  type,
  paymentDetails,
  paymentMethods,
  removeSaveAndNew = false,
  children,
}) => {
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  return (
    <>
      <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
        <DialogTrigger asChild>
          <Button size="2" iconStart={PlusIcon}>
            Add {PAYMENT_TYPE_TITLE[type]}
          </Button>
        </DialogTrigger>

        <PaymentDialogContent type={type} isEditMode={false}>
          <PaymentForm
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
