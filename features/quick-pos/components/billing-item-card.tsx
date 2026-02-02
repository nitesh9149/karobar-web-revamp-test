import { EditIcon, TrashIconRed } from "@/components/icons";
import { Card } from "@/components/ui/card";
import { IconButton } from "@/components/ui/icon-button";
import { BodyMd, BodySm } from "@/components/ui/typography";
import { IncreaseOrDecreaseNumberInput } from "./increase-decrease-number-input";
import { EditBillingItemDialog } from "./edit-billing-item-dialog";
import { useEffect, useState } from "react";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";

const BillingItemCard = ({ item, remove, update, index }) => {
  const [count, setCount] = useState(item?.quantity);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [discountAmount, setDiscountAmount] = useState(0);

  const currencyFormatter = useCurrencyPositionFormatter();

  useEffect(() => {
    const discountAmount =
      count * Number(item?.rate) * (Number(item?.discountPercent) / 100);
    setDiscountAmount(discountAmount);
    update(index, {
      ...item,
      quantity: count,
    });
  }, [count, item?.discountPercent, index]);

  const totalAmount =
    item?.quantity * Number(item?.rate) - Number(discountAmount);

  useEffect(() => {
    update(index, {
      ...item,
      totalAmount: totalAmount,
      discountAmount: Number(Number(discountAmount.toFixed(2))),
    });
  }, [totalAmount, discountAmount, index]);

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
          setCount={setCount}
        />
        <BodyMd className="text-primary font-medium">
          {currencyFormatter(totalAmount)}
        </BodyMd>
      </div>
    </Card>
  );
};
export { BillingItemCard };
