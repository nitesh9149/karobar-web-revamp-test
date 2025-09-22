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
  return (
    <>
      <DialogContentBorderedScrollableArea className="space-y-6">
        <BodyMd className="text-default-secondary">
          {t("lowStockWarningDialogConfirmationDescription")}
        </BodyMd>
        <div className="space-y-3">
          {billingItemsWithLowStock?.map((item, index) => (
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
  const remainedQuantity =
    Number(item?.name?.net_quantity) - Number(item?.quantity);

  const islowStock =
    remainedQuantity <= Number(item?.name?.low_stock) && remainedQuantity > 0;
  const isOutOfStock = remainedQuantity <= 0;

  const { t } = useTranslation();
  return (
    <div className="bg-tertiary p-3 rounded-4 space-y-3">
      <HeadingSm>
        {item?.name?.name} (
        {isOutOfStock ? t("outOfStock") : islowStock ? t("lowStock") : ""})
      </HeadingSm>
      <div className="grid grid-cols-3">
        <div className="space-y-1">
          <BodySm>{t("currentStock")}:</BodySm>
          <BodySm className="text-default font-medium">
            {quantityFormatter(item?.name?.net_quantity)}{" "}
            {item?.secondaryUnit
              ? item?.name?.secondary_unit_title
              : item?.name?.primary_unit_title}
          </BodySm>
        </div>
        <div className="space-y-1">
          <BodySm>{t("newSales")}:</BodySm>
          <BodySm className="text-default font-medium">
            {quantityFormatter(item?.quantity)}{" "}
            {item?.secondaryUnit
              ? item?.name?.secondary_unit_title
              : item?.name?.primary_unit_title}
          </BodySm>
        </div>
        <div className="space-y-1">
          <BodySm>{t("adjustedStock")}:</BodySm>
          <BodySm
            className={cn(
              "font-medium",
              islowStock && "text-orange",
              isOutOfStock && "text-secondary",
            )}
          >
            {quantityFormatter(remainedQuantity)}{" "}
            {item?.secondaryUnit
              ? item?.name?.secondary_unit_title
              : item?.name?.primary_unit_title}
          </BodySm>
        </div>
      </div>
    </div>
  );
};
export { ConfirmTransactionDialog };
