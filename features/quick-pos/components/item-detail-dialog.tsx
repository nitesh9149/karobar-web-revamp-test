import {
  Dialog,
  DialogContentBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import { BodyMd } from "@/components/ui/typography";

const ItemDetailDialog = ({ children }) => {
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContentBordered title="Item Details">
        <div>
          <ul className="space-y-4">
            {itemDetailList?.map((item, index) => (
              <li key={index} className="flex items-center gap-2">
                <BodyMd className="text-default-secondary w-32">
                  {item.label}:
                </BodyMd>
                <BodyMd>{item.value}</BodyMd>
              </li>
            ))}
          </ul>
        </div>
      </DialogContentBordered>
    </Dialog>
  );
};

const itemDetailList = [
  { label: "Item Name", value: "Eggs" },
  { label: "Item Type", value: "Product" },
  { label: "Item Price", value: "Rs. 400/pcs" },
  { label: "Item Description", value: "Fresh organic eggs" },
  { label: "Item Category", value: "Dairy Products" },
  { label: "Item Stock", value: "In Stock" },
  { label: "Item SKU", value: "EGG-12345" },
  { label: "Item Brand", value: "Farm Fresh" },
];

export { ItemDetailDialog };
