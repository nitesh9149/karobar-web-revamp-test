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

const SelectItemCard = ({ item, fields, append, update, remove }) => {
  const [count, setCount] = useState(1);
  const currentItem = fields?.find((field) => field.idx === item?.idx);
  const currentIndex = fields?.findIndex((field) => field.idx === item?.idx);
  const isItemSelected = currentItem?.idx === item?.idx;

  useEffect(() => {
    update(currentIndex, { ...currentItem, quantity: count });
  }, [count, currentIndex]);

  return (
    <div className="border border-border rounded-4 p-4 flex flex-col justify-between gap-3 relative">
      <div className="flex flex-col gap-3">
        {item?.image ? (
          <figure className="w-16 h-16 relative">
            <Image
              className="rounded-3 object-cover"
              alt="item"
              fill
              src={item?.image}
            />
          </figure>
        ) : (
          <div className="w-16 h-16 bg-surface-primary rounded-3 text-primary grid place-items-center font-medium">
            {getInitialsOfFirstTwoWords(item?.title)}
          </div>
        )}

        <BodyMd className="font-medium line-clamp-2">{item?.title}</BodyMd>
        <BodyMd className="text-default-secondary">Rs. 400/pcs</BodyMd>
      </div>
      <Tooltip>
        <TooltipTrigger className="absolute top-2 right-2">
          <ItemDetailDialog>
            <IconButton size="1" intent="ghost">
              <InfoIcon />
            </IconButton>
          </ItemDetailDialog>
        </TooltipTrigger>

        <TooltipContent title="View Item Details" side="bottom" />
      </Tooltip>

      {isItemSelected ? (
        <div className="flex gap-2 justify-between">
          <IncreaseOrDecreaseNumberInput
            count={currentItem?.quantity}
            setCount={setCount}
          />
          <EditBillingItemDialog>
            <IconButton intent="neutralOutline">
              <EditIcon />
            </IconButton>
          </EditBillingItemDialog>

          <IconButton
            onClick={() => {
              remove(currentIndex);
            }}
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
              title: item?.title,
              rate: item?.rate,
              quantity: item?.quantity,
            });
          }}
          size="2"
          intent="neutralAccent"
        >
          Select Item
        </Button>
      )}
    </div>
  );
};

export { SelectItemCard };
