import React, { useState } from "react";
import {
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
} from "../ui/dialog";
import { Badge } from "../ui/badge";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { formatDate } from "@/utils";
import { Button } from "../ui/button";
import { CycleIcon, TrashIcon } from "../icons";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { AlertDialog, AlertDialogTrigger } from "../ui/alert-dialog";
import {
  DeletePaymentDialogContent,
  RestorePaymentDialogContent,
} from "./deleted-payments";
import Image from "next/image";

const DeletedPaymentDetail = ({ paymentDetails, onClose }) => {
  const currencyFormatter = useCurrencyPositionFormatter();
  const [showRestoreDialog, setShowRestoreDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const paymentImages = [
    paymentDetails?.image_1 || null,
    paymentDetails?.image_2 || null,
    paymentDetails?.image_3 || null,
  ];

  return (
    <DialogContentBordered
      className="max-w-[550px]"
      title="Payment In"
      hidden={showDeleteDialog || showRestoreDialog}
      trailingNode={<Badge intent="errorSoft">Deleted</Badge>}
    >
      <>
        <DialogContentBorderedScrollableArea>
          <div className="space-y-6 mt-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <ReadOnlyLabel
                label="Receipt No."
                value={paymentDetails?.number || ""}
              />
              <ReadOnlyLabel
                label="Date"
                value={
                  paymentDetails?.date
                    ? formatDate(paymentDetails.date, "yyyy-MM-dd")
                    : ""
                }
              />
            </div>
            <ReadOnlyLabel
              label="Party Name"
              value={paymentDetails?.party_name || ""}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <ReadOnlyLabel
                label={
                  paymentDetails?.type === "payment-in"
                    ? "Paid Amount"
                    : "Received Amount"
                }
                value={
                  paymentDetails?.total_amount
                    ? currencyFormatter(paymentDetails?.total_amount)
                    : ""
                }
              />
              <ReadOnlyLabel
                label="Payment Method"
                value={paymentDetails?.from_account_name || ""}
              />
            </div>
            <div className="h-[1px] bg-surface-separator" />
            <ReadOnlyLabel label="Remarks" value={paymentDetails?.note || ""} />
            <div className="flex gap-2.5 items-center">
              {paymentImages.length > 0 &&
                paymentImages.map(
                  (image, i) =>
                    image && (
                      <figure
                        className="w-20 aspect-square object-cover relative overflow-hidden rounded-3 border border-soft"
                        key={i}
                      >
                        <Image src={image} alt={`payment image ${i}`} fill />
                      </figure>
                    )
                )}
            </div>
          </div>
        </DialogContentBorderedScrollableArea>
        <DialogFooterBordered>
          <AlertDialog
            open={showDeleteDialog}
            onOpenChange={setShowDeleteDialog}
          >
            <AlertDialogTrigger>
              <Button iconStart={TrashIcon} intent="dangerOutline">
                Delete
              </Button>
            </AlertDialogTrigger>
            <DeletePaymentDialogContent
              idx={paymentDetails?.idx}
              onSuccess={() => {
                setShowDeleteDialog(false);
                onClose();
              }}
            />
          </AlertDialog>
          <AlertDialog
            open={showRestoreDialog}
            onOpenChange={setShowRestoreDialog}
          >
            <AlertDialogTrigger>
              <Button iconStart={CycleIcon}>Restore</Button>
            </AlertDialogTrigger>
            <RestorePaymentDialogContent
              idx={paymentDetails?.idx}
              onSuccess={() => {
                setShowRestoreDialog(false);
                onClose();
              }}
            />
          </AlertDialog>
        </DialogFooterBordered>
      </>
    </DialogContentBordered>
  );
};

const ReadOnlyLabel = ({ label, value }) => {
  return (
    <div className="space-y-1">
      <Label className="text-default-secondary">{label}</Label>
      <Input readOnly value={value} />
    </div>
  );
};

export { DeletedPaymentDetail };
