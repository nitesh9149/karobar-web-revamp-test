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
import { useQuantityFormatter } from "@/hooks/use-quantity-formatter";
import { cn } from "@/utils";

const ConfirmTransactionDialog = ({
  openConfirmSaleDialog,
  setOpenConfirmSaleDialog,
  billingItemsWithLowStock,
  onSubmit,
}) => {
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
        <ConfirmTransactionDialogContent
          billingItemsWithLowStock={billingItemsWithLowStock}
          onSubmit={onSubmit}
        />
      </DialogContentBordered>
    </Dialog>
  );
};

const ConfirmTransactionDialogContent = ({
  billingItemsWithLowStock,
  onSubmit,
}) => {
  const [accepted, setAccepted] = useState(false);
  const { t } = useTranslation();

  const adjustedBillingItems = adjustNetQuantitiesItems(
    billingItemsWithLowStock,
  );
  return (
    <>
      <DialogContentBorderedScrollableArea className="space-y-6">
        <BodyMd className="text-default-secondary">
          {t("lowStockWarningDialogConfirmationDescription")}
        </BodyMd>
        <div className="space-y-3">
          {adjustedBillingItems?.map((item, index) => (
            <ConfirmSaleItemCard key={index} item={item} />
          ))}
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
            {t("dontShowNextTime")}
          </Label>
        </div>
        <div className="flex gap-2">
          <DialogClose asChild>
            <Button intent="outline">{t("cancel")}</Button>
          </DialogClose>
          <Button
            onClick={() => {
              onSubmit(accepted);
            }}
          >
            {t("confirmSale")}
          </Button>
        </div>
      </DialogFooterBordered>
    </>
  );
};

const ConfirmSaleItemCard = ({ item }) => {
  const quantityFormatter = useQuantityFormatter();

  const remainedQuantity = Number(item?.netQuantity) - Number(item?.quantity);

  const islowStock =
    remainedQuantity <= Number(item?.lowStock) && remainedQuantity > 0;
  const isOutOfStock = remainedQuantity <= 0;

  const { t } = useTranslation();
  return (
    <div className="bg-tertiary p-3 rounded-4 space-y-3">
      <HeadingSm>
        {item?.title} (
        {isOutOfStock ? t("outOfStock") : islowStock ? t("lowStock") : ""})
      </HeadingSm>
      <div className="grid grid-cols-3">
        <div className="space-y-1">
          <BodySm>{t("currentStock")}:</BodySm>
          <BodySm className="text-default font-medium">
            {quantityFormatter(item?.netQuantity)} {item?.primaryUnit}
          </BodySm>
        </div>
        <div className="space-y-1">
          <BodySm>{t("newSales")}:</BodySm>
          <BodySm className="text-default font-medium">
            {quantityFormatter(
              item?.isSecondaryUnit
                ? item?.secondaryUnitQuantity
                : item?.quantity,
            )}{" "}
            {item?.isSecondaryUnit ? item?.secondaryUnit : item?.primaryUnit}
          </BodySm>
        </div>
        <div className="space-y-1">
          <BodySm>{t("newStock")}:</BodySm>
          <BodySm
            className={cn(
              "font-medium",
              islowStock && "text-orange",
              isOutOfStock && "text-secondary",
            )}
          >
            {quantityFormatter(remainedQuantity)} {item?.primaryUnit}
          </BodySm>
        </div>
      </div>
    </div>
  );
};

function adjustNetQuantitiesItems(data) {
  const updated = [];
  const usedQuantities = {}; // track per item idx

  for (const item of data) {
    const key = item.idx;
    if (!usedQuantities[key]) usedQuantities[key] = 0;

    const newItem = JSON.parse(JSON.stringify(item));
    let effectiveQty = Number(newItem.quantity);

    // ✅ handle secondary unit conversion
    if (newItem.isSecondaryUnit && newItem.conversionRate) {
      newItem.secondaryUnitQuantity = Number(newItem.quantity); // original
      effectiveQty = Number(newItem.quantity) / Number(newItem.conversionRate);
      newItem.quantity = effectiveQty; // converted replaces original
    }

    if (usedQuantities[key] === 0) {
      // first occurrence: unchanged
      newItem.netQuantity = item.netQuantity;
    } else {
      // later: subtract cumulative
      newItem.netQuantity = item.netQuantity - usedQuantities[key];
    }

    usedQuantities[key] += effectiveQty;
    updated.push(newItem);
  }

  return updated;
}

export { ConfirmTransactionDialog };
