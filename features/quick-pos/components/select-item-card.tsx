import { EditIcon, InfoIcon, TrashIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { BodyMd } from "@/components/ui/typography";
import { getInitialsOfFirstTwoWords } from "@/utils";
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
import { ImagePreview } from "@/components/image-preview";
import { useTranslation } from "@/lib/next-i18next";

const SelectItemCard = ({ item, fields, append, update, remove, index }) => {
  const { t } = useTranslation();
  const [count, setCount] = useState(1);
  const currentItem = fields?.find((field) => field.idx === item?.idx);
  const currentIndex = fields?.findIndex((field) => field.idx === item?.idx);
  const isItemSelected = currentItem?.idx === item?.idx;

  const currencyFormatter = useCurrencyPositionFormatter();

  useEffect(() => {
    update(currentIndex, { ...currentItem, quantity: count });
  }, [count, currentIndex]);

  return (
    <div className="border border-border rounded-4 p-4 flex flex-col justify-between gap-3 relative max-w-[300px]">
      <div className="flex flex-col gap-3">
        {item?.item_image ? (
          <ImagePreview src={[item?.item_image]}>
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

        <div className="space-y-1.5">
          <BodyMd className="font-medium line-clamp-2">{item?.name}</BodyMd>
          <BodyMd className="text-default-secondary">
            {currencyFormatter(item?.sales_price)}
            {""}
            {`${item?.primary_unit_title ? "/" + item?.primary_unit_title : ""}`}
          </BodyMd>
        </div>
      </div>
      <Tooltip>
        <TooltipTrigger className="absolute top-2 right-2">
          <ItemDetailDialog item={item}>
            <IconButton size="1" intent="ghost">
              <InfoIcon />
            </IconButton>
          </ItemDetailDialog>
        </TooltipTrigger>

        <TooltipContent title="viewItemDetails" side="bottom" />
      </Tooltip>

      {isItemSelected ? (
        <div className="flex gap-2 justify-between">
          <IncreaseOrDecreaseNumberInput
            count={currentItem?.quantity}
            setCount={setCount}
          />
          <EditBillingItemDialog
            item={currentItem}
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
        <Button
          onClick={() => {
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
              totalAmount: 0,
            });
          }}
          size="2"
          intent="neutralAccent"
        >
          {t("selectItem")}
        </Button>
      )}
    </div>
  );
};

export { SelectItemCard };
