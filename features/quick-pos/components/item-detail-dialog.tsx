import {
  Dialog,
  DialogContentBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import { BodyMd } from "@/components/ui/typography";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { it } from "node:test";

const ItemDetailDialog = ({ children, item }) => {
  const currencyFormatter = useCurrencyPositionFormatter();

  const itemDetailList = [
    { label: "Item Name", value: item?.name },
    { label: "Item Type", value: item?.item_type_title },
    { label: "Sales Price", value: currencyFormatter(item?.sales_price) },
    { label: "Purchase Price", value: currencyFormatter(item?.purchase_price) },
    {
      label: "Wholesale Price",
      value: Number(item?.wholesale_price)
        ? `${currencyFormatter(item?.wholesale_price)} for ${Number(item?.wholesale_quantity)} ${item?.primary_unit_title ? item?.primary_unit_title : "Units"}`
        : null,
    },
    { label: "Primary Unit", value: item?.primary_unit_title },
    { label: "Secondary Unit", value: item?.secondary_unit_title },
    {
      label: "Conversion Rate",
      value: item?.secondary_unit_title
        ? `1 ${item?.primary_unit_title} = ${item?.conversion_rate} ${item?.secondary_unit_title}`
        : null,
    },
    { label: "Item Code", value: item?.code },
  ];
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContentBordered title="Item Details">
        <div>
          <ul className="space-y-4">
            {itemDetailList?.map(
              (item, index) =>
                item?.value && (
                  <li key={index} className="flex items-center gap-2">
                    <BodyMd className="text-default-secondary w-32">
                      {item.label}:
                    </BodyMd>
                    <BodyMd>{item.value}</BodyMd>
                  </li>
                ),
            )}
          </ul>
        </div>
      </DialogContentBordered>
    </Dialog>
  );
};

export { ItemDetailDialog };
