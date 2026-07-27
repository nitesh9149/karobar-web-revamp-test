import { EditIcon, TrashIconRed } from "@/components/icons";
import { Card } from "@/components/ui/card";
import { IconButton } from "@/components/ui/icon-button";
import { BodyMd, BodySm } from "@/components/ui/typography";
import { IncreaseOrDecreaseNumberInput } from "./increase-decrease-number-input";
import { EditBillingItemDialog } from "./edit-billing-item-dialog";
import { useState } from "react";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useBusinessStore } from "@/stores/business";
import { useShallow } from "zustand/react/shallow";
import { getStockQuantityLimit } from "../stock-utils";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "@/lib/next-i18next";

const BillingItemCard = ({ item, remove, update, index }) => {
  const { t } = useTranslation();
  const [openEditDialog, setOpenEditDialog] = useState(false);

  const discountAmount = Number(item?.discountAmount) || 0;

  const currencyFormatter = useCurrencyPositionFormatter();
  const { toast } = useToast();

  const { preventOutOfStockSale } = useBusinessStore(
    useShallow((state) => ({
      preventOutOfStockSale:
        state.settings.inventorySettings?.preventOutOfStockSale,
    })),
  );

  // Cap the quantity control at available stock when the setting is on.
  const quantityLimit = getStockQuantityLimit(item, preventOutOfStockSale);

  const showInsufficientStockToast = () =>
    toast({
      intent: "destructiveOutline",
      title: t("insufficientStockCannotAddQuantity"),
    });

  // When user changes quantity via IncreaseOrDecreaseNumberInput,
  // recalculate discount from discountPercent
  const handleSetCount = (newCount) => {
    const newDiscountAmount =
      newCount * Number(item?.rate) * (Number(item?.discountPercent) / 100);
    const newTotalAmount =
      newCount * Number(item?.rate) - Number(newDiscountAmount);
    update(index, {
      ...item,
      quantity: newCount,
      discountAmount: Number(newDiscountAmount.toFixed(2)),
      totalAmount: newTotalAmount,
    });
  };

  const totalAmount =
    item?.quantity * Number(item?.rate) - Number(discountAmount);

  return (
    <Card
      onClick={() => {
        setOpenEditDialog(true);
      }}
      className="md:flex-col md:items-start cursor-pointer"
    >
      <div className="flex justify-between items-center gap-2 w-full">
        <BodyMd className="font-medium">{item?.title}</BodyMd>
        <div
          onClick={(e) => {
            e.stopPropagation();
          }}
          className="flex gap-1"
        >
          <EditBillingItemDialog
            item={item}
            open={openEditDialog}
            setOpen={setOpenEditDialog}
            update={update}
            index={index}
            remove={remove}
          >
            <IconButton size="1" intent="ghost">
              <EditIcon />
            </IconButton>
          </EditBillingItemDialog>

          <IconButton
            onClick={() => {
              remove(index);
            }}
            size="1"
            intent="ghost"
          >
            <TrashIconRed />
          </IconButton>
        </div>
      </div>
      <BodySm>
        {item?.quantity}{" "}
        {item?.isSecondaryUnit ? item?.secondaryUnit : item?.primaryUnit} X{" "}
        {currencyFormatter(item?.rate)}
      </BodySm>
      {Number(item?.discountAmount) > 0 && (
        <BodySm>
          {Number(item?.discountPercent)}% Discount ={" "}
          {currencyFormatter(item?.discountAmount)}
        </BodySm>
      )}
      <div className="flex justify-between items-center gap-2 w-full">
        <IncreaseOrDecreaseNumberInput
          count={item?.quantity}
          setCount={handleSetCount}
          limit={quantityLimit}
          onLimitReached={
            quantityLimit === undefined ? undefined : showInsufficientStockToast
          }
        />
        <BodyMd className="text-primary font-medium">
          {currencyFormatter(totalAmount)}
        </BodyMd>
      </div>
    </Card>
  );
};
export { BillingItemCard };
