import { EditIcon, InfoIcon, TrashIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { BodyMd } from "@/components/ui/typography";
import { cn, getInitialsOfFirstTwoWords, roundOffQuantity } from "@/utils";
import Image from "next/image";
import { useEffect, useState } from "react";
import { IncreaseOrDecreaseNumberInput } from "./increase-decrease-number-input";
import { EditBillingItemDialog } from "./edit-billing-item-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ItemDetailDialog } from "./item-detail-dialog";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { ImagePreview as ImagePreviewBase } from "@/components/image-preview";
import { useTranslation } from "@/lib/next-i18next";
import { useQuantityFormatter } from "@/hooks/use-quantity-formatter";
import { useBusinessStore } from "@/stores/business";
import { useShallow } from "zustand/react/shallow";
import { getStockQuantityLimit } from "../stock-utils";
import { useToast } from "@/hooks/use-toast";

const ImagePreview: any = ImagePreviewBase;

const SelectItemCard = ({ item, fields, append, update, remove }) => {
  const { t } = useTranslation();
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const currentItem = fields?.find((field) => field.idx === item?.idx);
  const currentIndex = fields?.findIndex((field) => field.idx === item?.idx);
  const isItemSelected = currentItem?.idx === item?.idx;

  // Initialize count from currentItem if selected, otherwise default to 1
  const [count, setCount] = useState(currentItem?.quantity ?? 1);

  const currencyFormatter = useCurrencyPositionFormatter();
  const quantityFormatter = useQuantityFormatter();
  const { toast } = useToast();

  const { preventOutOfStockSale } = useBusinessStore(
    useShallow((state) => ({
      preventOutOfStockSale:
        state.settings.inventorySettings?.preventOutOfStockSale,
    })),
  );

  const quantityLimit = getStockQuantityLimit(
    currentItem,
    preventOutOfStockSale,
  );
  // Stock available for a fresh add (primary units, quantity starts at 1).
  const addStockLimit =
    preventOutOfStockSale && item?.item_type === "product"
      ? Math.max(0, Math.floor(Number(item?.net_quantity ?? 0)))
      : undefined;
  const canIncrementQuantity =
    quantityLimit === undefined || count < quantityLimit;

  const showInsufficientStockToast = () =>
    toast({
      intent: "destructiveOutline",
      title: t("insufficientStockCannotAddQuantity"),
    });

  // Sync local count state with currentItem.quantity when component remounts or item changes
  useEffect(() => {
    if (isItemSelected && currentItem?.quantity !== count) {
      setCount(currentItem?.quantity);
    }
  }, [isItemSelected, currentItem?.quantity]);

  useEffect(() => {
    if (isItemSelected && currentItem && count !== currentItem.quantity) {
      const newDiscountAmount =
        count *
        Number(currentItem?.rate) *
        (Number(currentItem?.discountPercent || 0) / 100);
      const newTotalAmount =
        count * Number(currentItem?.rate) - Number(newDiscountAmount);
      update(currentIndex, {
        ...currentItem,
        quantity: count,
        discountAmount: Number(newDiscountAmount.toFixed(2)),
        totalAmount: newTotalAmount,
      });
    }
  }, [count, currentIndex, isItemSelected]);

  return (
    <div
      onClick={() => {
        if (!isItemSelected) {
          // Can't start a sale for an out-of-stock item when the setting is on.
          if (addStockLimit !== undefined && addStockLimit < 1) {
            showInsufficientStockToast();
            return;
          }
          append({
            idx: item?.idx,
            title: item?.name,
            salesPrice: item?.sales_price,
            rate: item?.sales_price,
            quantity: 1,
            discountPercent: null,
            discountAmount: null,
            primaryUnit: item?.primary_unit_title,
            secondaryUnit: item?.secondary_unit_title,
            conversionRate: item?.conversion_rate,
            secondaryUnitSalesPrice: item?.secondary_unit_sales_price,
            isSecondaryUnit: false,
            wholesalePrice: item?.wholesale_price,
            wholesaleQuantity: item?.wholesale_quantity,
            totalAmount: Number(item?.sales_price),
            itemType: item?.item_type,
            netQuantity: item?.net_quantity,
            lowStock: item?.low_stock,
          });
        } else if (!canIncrementQuantity) {
          // Reached available stock — incrementing would oversell.
          showInsufficientStockToast();
        } else if (count < 99999999) {
          setCount((prevCount) => roundOffQuantity(prevCount + 1));
        }
      }}
      className={cn(
        "border border-border rounded-4 p-4 flex flex-col justify-between gap-3 relative max-w-[300px] cursor-pointer select-none",
        isItemSelected && "bg-secondary",
      )}
    >
      <div className="flex flex-col gap-3">
        <div
          onClick={(e) => {
            e.stopPropagation();
          }}
          className="w-fit"
        >
          {item?.item_image ? (
            <ImagePreview className="w-fit" src={[item?.item_image]}>
              <figure className="w-16 h-16 relative cursor-pointer">
                <Image
                  className="rounded-3 object-cover"
                  alt="item"
                  fill
                  src={item?.item_image}
                />
              </figure>
            </ImagePreview>
          ) : (
            <div className="w-16 h-16 bg-surface-primary rounded-3 text-primary grid place-items-center font-medium">
              {getInitialsOfFirstTwoWords(item?.name)}
            </div>
          )}
        </div>

        <div className="space-y-2">
          <BodyMd className="font-medium line-clamp-2">{item?.name}</BodyMd>
          {item?.item_type === "product" && (
            <BodyMd className="text-default-secondary">
              {t("qty")}: {quantityFormatter(item?.net_quantity ?? 0)}{" "}
              {item?.primary_unit_title}
            </BodyMd>
          )}
          <BodyMd className="text-default-secondary">
            {currencyFormatter(item?.sales_price)}
            {""}
            {`${item?.primary_unit_title ? "/" + item?.primary_unit_title : ""}`}
          </BodyMd>
        </div>
      </div>
      <div
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        <Tooltip>
          <ItemDetailDialog item={item}>
            <IconButton size="1" intent="ghost">
              <InfoIcon />
            </IconButton>
          </ItemDetailDialog>

          <TooltipContent title="viewItemDetails" side="bottom" />
        </Tooltip>
      </div>

      {isItemSelected ? (
        <div
          onClick={(e) => {
            e.stopPropagation();
          }}
          className="flex gap-2 justify-between"
        >
          <IncreaseOrDecreaseNumberInput
            count={currentItem?.quantity}
            setCount={setCount}
            limit={quantityLimit}
            onLimitReached={
              quantityLimit === undefined
                ? undefined
                : showInsufficientStockToast
            }
          />
          <EditBillingItemDialog
            item={currentItem}
            open={openEditDialog}
            setOpen={setOpenEditDialog}
            update={update}
            index={currentIndex}
            remove={remove}
          >
            <IconButton intent="neutralOutline">
              <EditIcon />
            </IconButton>
          </EditBillingItemDialog>

          <IconButton
            onClick={() => remove(currentIndex)}
            intent="ghost"
            className="text-icon-error bg-surface-secondary hover:text-icon-error  hover:bg-surface-secondary-hover active:bg-surface-error-hover"
          >
            <TrashIcon />
          </IconButton>
        </div>
      ) : (
        <div className="text-default bg-surface text-14 rounded-4 h-9 font-medium px-3 py-2 text-center">
          {t("clickToSelect")}
        </div>
      )}
    </div>
  );
};

export { SelectItemCard };
