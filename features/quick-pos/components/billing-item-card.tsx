import { EditIcon, TrashIcon, TrashIconRed } from "@/components/icons";
import { Card } from "@/components/ui/card";
import { IconButton } from "@/components/ui/icon-button";
import { BodyMd, BodySm } from "@/components/ui/typography";
import { IncreaseOrDecreaseNumberInput } from "./increase-decrease-number-input";
import { EditBillingItemDialog } from "./edit-billing-item-dialog";
import { useEffect, useState } from "react";

const BillingItemCard = ({ item, remove, update, index }) => {
  const [count, setCount] = useState(item?.quantity);

  useEffect(() => {
    update(index, { ...item, quantity: count });
  }, [count, index]);

  return (
    <Card className="md:flex-col md:items-start">
      <div className="flex justify-between items-center gap-2 w-full">
        <BodyMd className="font-medium">{item?.title}</BodyMd>
        <div className="flex gap-1">
          <EditBillingItemDialog>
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
        {item?.quantity} Pcs X Rs. {item?.rate}
      </BodySm>
      <div className="flex justify-between items-center gap-2 w-full">
        <IncreaseOrDecreaseNumberInput
          count={item?.quantity}
          setCount={setCount}
        />
        <BodyMd className="text-primary font-medium">Rs. 400</BodyMd>
      </div>
    </Card>
  );
};
export { BillingItemCard };
