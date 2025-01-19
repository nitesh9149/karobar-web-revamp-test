import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import {
  PAYMENT_TYPE_TITLE,
  PaymentDialogContent,
  PaymentForm,
} from "./payment-form";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "@/components/icons";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import mixpanel from "@/lib/mixpanel";

const AddPaymentDialog = ({
  type,
  paymentDetails,
  removeSaveAndNew = false,
}) => {
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const createPermissionKey =
    type === "payment-in" ? "create_sale" : "create_purchase";
  const isPermissionCreateSale = useStaffPermissionCheck(createPermissionKey);

  return (
    <>
      <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
        <DialogTrigger asChild>
          {isPermissionCreateSale && (
            <Button
              size="2"
              iconStart={PlusIcon}
              onClick={() => {
                mixpanel.trackTransactionCTA({ type, isBtn: true });
              }}
            >
              Add {PAYMENT_TYPE_TITLE[type]}
            </Button>
          )}
        </DialogTrigger>

        <PaymentDialogContent type={type} isEditMode={false}>
          <PaymentForm
            paymentDetails={paymentDetails || null}
            closeDialog={() => setShowPaymentDialog(false)}
            removeSaveAndNew={removeSaveAndNew}
          />
        </PaymentDialogContent>
      </Dialog>
    </>
  );
};

export { AddPaymentDialog };
