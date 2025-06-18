import { EditIcon, TrashIcon, TrashIconRed } from "@/components/icons";
import { Card } from "@/components/ui/card";
import { IconButton } from "@/components/ui/icon-button";
import { BodyMd, BodySm } from "@/components/ui/typography";
import { IncreaseOrDecreaseNumberInput } from "./increase-decrease-number-input";

const BillingItemCard = () => {
  return (
    <Card className="md:flex-col md:items-start">
      <div className="flex justify-between items-center gap-2 w-full">
        <BodyMd className="font-medium">Gluten-Free Pasta</BodyMd>
        <div className="flex gap-1">
          <IconButton size="1" intent="ghost">
            <EditIcon />
          </IconButton>
          <IconButton size="1" intent="ghost">
            <TrashIconRed />
          </IconButton>
        </div>
      </div>
      <BodySm>2 Pcs X Rs. 200</BodySm>
      <div className="flex justify-between items-center gap-2 w-full">
        <IncreaseOrDecreaseNumberInput />
        <BodyMd className="text-primary font-medium">Rs. 400</BodyMd>
      </div>
    </Card>
  );
};
export { BillingItemCard };
