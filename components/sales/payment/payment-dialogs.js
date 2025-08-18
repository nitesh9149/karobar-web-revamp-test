import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import {
  PAYMENT_TYPE_TRANS_KEY_MAPPING,
  PaymentDialogContent,
  PaymentForm,
} from "./payment-form";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "@/components/icons";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "@/lib/next-i18next";

const AddPaymentDialog = ({
  type,
  paymentDetails,
  removeSaveAndNew = false,
}) => {
  const { t } = useTranslation();
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const createPermissionKey =
    type === "payment-in" ? "create_sale" : "create_purchase";
  const isPermissionCreateSale = useStaffPermissionCheck(createPermissionKey);

  console.log({ type });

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
              {t("addType", { type: t(PAYMENT_TYPE_TRANS_KEY_MAPPING[type]) })}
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
