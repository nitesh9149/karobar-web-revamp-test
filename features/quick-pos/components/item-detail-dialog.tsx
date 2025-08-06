import {
  Dialog,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogTrigger,
} from "@/components/ui/dialog";
import { TooltipTrigger } from "@/components/ui/tooltip";
import { BodyMd } from "@/components/ui/typography";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useQuantityFormatter } from "@/hooks/use-quantity-formatter";

const ItemDetailDialog = ({ children, item }) => {
  const currencyFormatter = useCurrencyPositionFormatter();
  const quantityFormatter = useQuantityFormatter();

  const itemDetailList = [
    { label: "Item Name", value: item?.name },
    { label: "Item Type", value: item?.item_type_title },
    {
      label: "Sales Price",
      value: Number(item?.sales_price)
        ? currencyFormatter(item?.sales_price)
        : "",
    },
    {
      label: "Purchase Price",
      value: Number(item?.purchase_price)
        ? currencyFormatter(item?.purchase_price)
        : "",
    },
    {
      label: "MRP",
      value: Number(item?.market_price)
        ? currencyFormatter(item?.market_price)
        : "",
    },
    {
      label: "Wholesale Price",
      value: Number(item?.wholesale_price)
        ? `${currencyFormatter(item?.wholesale_price)} for ${Number(item?.wholesale_quantity)} ${item?.primary_unit_title ? item?.primary_unit_title : "Units"}`
        : null,
    },
    { label: "Primary Unit", value: item?.primary_unit_title },
    {
      label: "Low Stock",
      value: Number(item?.low_stock)
        ? `${quantityFormatter(item?.low_stock)} ${item?.primary_unit_title}`
        : "",
    },
    { label: "Secondary Unit", value: item?.secondary_unit_title },
    {
      label: "Conversion Rate",
      value: item?.secondary_unit_title
        ? `1 ${item?.primary_unit_title} = ${item?.conversion_rate} ${item?.secondary_unit_title}`
        : null,
    },
    {
      label: "Secondary Unit Sale Price",
      value: Number(item?.secondary_unit_sales_price)
        ? currencyFormatter(item?.secondary_unit_sales_price)
        : "",
    },

    { label: "Item Code", value: item?.code },
    { label: "HS Code", value: item?.hs_code },
    { label: "Location", value: item?.location },
    { label: "Description", value: item?.description },
  ];
  return (
    <Dialog>
      <DialogTrigger asChild>
        <TooltipTrigger asChild className="absolute top-2 right-2">
          {children}
        </TooltipTrigger>
      </DialogTrigger>
      <DialogContentBordered title="Item Details">
        <div>
          <DialogContentBorderedScrollableArea>
            <ul className="space-y-4">
              {itemDetailList?.map(
                (item, index) =>
                  item?.value && (
                    <li key={index} className="flex items-center gap-2">
                      <BodyMd className="text-default-secondary w-40">
                        {item.label}:
                      </BodyMd>
                      <BodyMd>{item.value}</BodyMd>
                    </li>
                  ),
              )}
            </ul>
          </DialogContentBorderedScrollableArea>
        </div>
      </DialogContentBordered>
    </Dialog>
  );
};

export { ItemDetailDialog };
