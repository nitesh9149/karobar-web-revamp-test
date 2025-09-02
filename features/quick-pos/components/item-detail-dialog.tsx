import {
  Dialog,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogTrigger,
} from "@/components/ui/dialog";
import { TooltipTrigger } from "@/components/ui/tooltip";
import { BodyMd } from "@/components/ui/typography";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useTranslation } from "@/lib/next-i18next";
import { useQuantityFormatter } from "@/hooks/use-quantity-formatter";

const ItemDetailDialog = ({ children, item }) => {
  const { t } = useTranslation();
  const currencyFormatter = useCurrencyPositionFormatter();
  const quantityFormatter = useQuantityFormatter();

  const itemDetailList = [
    { label: t("itemName"), value: item?.name },
    {
      label: t("quantity"),
      value: `${item?.net_quantity} ${item?.primary_unit_title}`,
    },
    { label: t("itemType"), value: item?.item_type_title },
    {
      label: t("salesPrice"),
      value: currencyFormatter(item?.sales_price),
    },
    {
      label: t("purchasePrice"),
      value: Number(item?.purchase_price)
        ? currencyFormatter(item?.purchase_price)
        : "",
    },
    {
      label: t("mrp"),
      value: Number(item?.market_price)
        ? currencyFormatter(item?.market_price)
        : "",
    },
    {
      label: t("wholesalePrice"),
      value: Number(item?.wholesale_price)
        ? `${currencyFormatter(item?.wholesale_price)} for ${Number(item?.wholesale_quantity)} ${item?.primary_unit_title ? item?.primary_unit_title : "Units"}`
        : null,
    },
    { label: t("primaryUnit"), value: item?.primary_unit_title },
    {
      label: t("lowStock"),
      value: Number(item?.low_stock)
        ? `${quantityFormatter(item?.low_stock)} ${item?.primary_unit_title}`
        : "",
    },
    { label: t("secondaryUnit"), value: item?.secondary_unit_title },
    {
      label: t("conversionRate"),
      value: item?.secondary_unit_title
        ? `1 ${item?.primary_unit_title} = ${item?.conversion_rate} ${item?.secondary_unit_title}`
        : null,
    },
    {
      label: t("secondaryUnitSalePrice"),
      value: Number(item?.secondary_unit_sales_price)
        ? currencyFormatter(item?.secondary_unit_sales_price)
        : "",
    },

    { label: t("itemCode"), value: item?.code },
    { label: t("HSCode"), value: item?.hs_code },
    { label: t("location"), value: item?.location },
    { label: t("description"), value: item?.description },
  ];

  return (
    <Dialog>
      <DialogTrigger asChild>
        <TooltipTrigger asChild className="absolute top-2 right-2">
          {children}
        </TooltipTrigger>
      </DialogTrigger>
      <DialogContentBordered
        title="Item Details"
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        <div>
          <DialogContentBorderedScrollableArea>
            <ul className="space-y-4">
              {itemDetailList?.map(
                (item, index) =>
                  item?.value && (
                    <li key={index} className="flex items-center gap-2">
                      <BodyMd className="text-default-secondary w-52">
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
