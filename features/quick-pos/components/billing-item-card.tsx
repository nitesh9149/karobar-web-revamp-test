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
import {
  getTaxRateName,
  hasQuickPosItemTax,
  withQuickPosItemTotals,
} from "../billing-item-utils";
import { useToast } from "@/hooks/use-toast";
import { useItemWiseTaxEnabled } from "@/hooks/use-item-wise-tax-enabled";
import { useTranslation } from "@/lib/next-i18next";

const BillingItemCard = ({ item, remove, update, index }) => {
  const { t } = useTranslation();
  const [openEditDialog, setOpenEditDialog] = useState(false);

  const currencyFormatter = useCurrencyPositionFormatter();
  const { toast } = useToast();

  const { preventOutOfStockSale, taxRate } = useBusinessStore(
    useShallow((state) => ({
      preventOutOfStockSale:
        state.settings.inventorySettings?.preventOutOfStockSale,
      taxRate: state.settings.taxRate,
    })),
  );
  const itemWiseTax = useItemWiseTaxEnabled();

  const hasItemTax = hasQuickPosItemTax(item, itemWiseTax);
  const taxLabel =
    getTaxRateName(taxRate, item?.taxPercent, item?.taxCode) ||
    `${item?.taxCode || t("tax")} ${Number(item?.taxPercent)}%`;

  // Cap the quantity control at available stock when the setting is on.
  const quantityLimit = getStockQuantityLimit(item, preventOutOfStockSale);

  const showInsufficientStockToast = () =>
    toast({
      intent: "destructiveOutline",
      title: t("insufficientStockCannotAddQuantity"),
    });

  // When user changes quantity via IncreaseOrDecreaseNumberInput,
  // recalculate discount from discountPercent and the item tax
  const handleSetCount = (newCount) => {
    update(index, withQuickPosItemTotals(item, newCount, itemWiseTax));
  };

  const totalAmount = Number(item?.totalAmount) || 0;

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
      {/* an item taxed at 0% still shows its tax line, as 0, so it reads as
          taxed at 0% rather than untaxed */}
      {hasItemTax && (
        // a long rate name truncates, in full on hover; the amount stays whole
        <BodySm className="flex max-w-full gap-1">
          <span className="truncate" title={taxLabel}>
            {taxLabel}
          </span>
          <span className="flex-shrink-0 whitespace-nowrap">
            = {currencyFormatter(item?.taxAmount)}
          </span>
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
