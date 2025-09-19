import { useTranslation } from "@/lib/next-i18next";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogClose,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
} from "../ui/dialog";
import { BodyMd, BodySm, HeadingSm } from "../ui/typography";
import { Checkbox } from "../ui/checkbox";
import { Label } from "../ui/label";
import { useState } from "react";

const ConfirmTransactionDialog = ({
  openConfirmSaleDialog,
  setOpenConfirmSaleDialog,
}) => {
  const [accepted, setAccepted] = useState(false);
  const { t } = useTranslation();
  return (
    <Dialog
      open={openConfirmSaleDialog}
      onOpenChange={setOpenConfirmSaleDialog}
    >
      <DialogContentBordered
        title="confirmSale"
        className="max-w-[600px]"
        headerClassName="border-b-0"
      >
        <>
          <DialogContentBorderedScrollableArea className="space-y-6">
            <BodyMd className="text-default-secondary">
              Following items will be low or out of stock. Are you sure you want
              to record this sale?
            </BodyMd>
            <div className="space-y-3">
              <ConfirmSaleItemCard />
              <ConfirmSaleItemCard />
              <ConfirmSaleItemCard />
            </div>
          </DialogContentBorderedScrollableArea>
          <DialogFooterBordered className="justify-between">
            <div className="flex items-center justify-start gap-2">
              <Checkbox
                id="lowStockCheckbox"
                checked={accepted}
                onCheckedChange={setAccepted}
              />
              <Label className="font-normal text-16" htmlFor="lowStockCheckbox">
                Don’t Show Next Time
              </Label>
            </div>
            <div className="flex gap-2">
              <DialogClose asChild>
                <Button intent="outline">{t("cancel")}</Button>
              </DialogClose>
              <Button>Confirm Sale</Button>
            </div>
          </DialogFooterBordered>
        </>
      </DialogContentBordered>
    </Dialog>
  );
};

const ConfirmSaleItemCard = () => {
  return (
    <div className="bg-tertiary p-3 rounded-4 space-y-3">
      <HeadingSm>Item Name (eg. Low Stock)</HeadingSm>
      <div className="grid grid-cols-3">
        <div className="space-y-1">
          <BodySm>Current Stock:</BodySm>
          <BodySm className="text-default font-medium">10 BOX</BodySm>
        </div>
        <div className="space-y-1">
          <BodySm>New Sales:</BodySm>
          <BodySm className="text-default font-medium">10 BOX</BodySm>
        </div>
        <div className="space-y-1">
          <BodySm>Adjusted Stock:</BodySm>
          <BodySm className="font-medium text-secondary">10 BOX</BodySm>
        </div>
      </div>
    </div>
  );
};
export { ConfirmTransactionDialog };
