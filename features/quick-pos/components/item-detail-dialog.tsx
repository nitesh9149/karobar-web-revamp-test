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
import { useBusinessStore } from "@/stores/business";
import {
  getPriceTaxTypeLabel,
  isItemTaxApplied,
} from "@/components/inventory/item-detail/item-detail-tabbed-view";

const ItemDetailDialog = ({ children, item }) => {
  const { t } = useTranslation();
  const currencyFormatter = useCurrencyPositionFormatter();
  const quantityFormatter = useQuantityFormatter();
  const itemWiseTax = useBusinessStore(
    (state) => !!state.settings.inventorySettings?.itemWiseTax,
  );
  const isTaxApplied = isItemTaxApplied(item, itemWiseTax);

  const withTaxTypeSuffix = (price: string | null, withTax: boolean) =>
    price && isTaxApplied ? (
      <>
        {price}
        <span className="text-default-tertiary">
          {` · ${t(getPriceTaxTypeLabel(withTax))}`}
        </span>
      </>
    ) : (
      price
    );

  const itemDetailList = [
    { label: t("itemName"), value: item?.name },
    {
      label: t("quantity"),
      value:
        item?.item_type === "product" &&
        `${quantityFormatter(item?.net_quantity ?? 0)} ${item?.primary_unit_title}`,
    },
    { label: t("itemType"), value: item?.item_type_title },
    {
      label: t("salesPrice"),
      value: withTaxTypeSuffix(
        currencyFormatter(item?.sales_price),
        item?.sales_price_with_tax,
      ),
    },
    {
      label: t("purchasePrice"),
      value: withTaxTypeSuffix(
        Number(item?.purchase_price)
          ? currencyFormatter(item?.purchase_price)
          : "",
        item?.purchase_price_with_tax,
      ),
    },
    {
      label: t("mrp"),
      value: Number(item?.market_price)
        ? currencyFormatter(item?.market_price)
        : "",
    },
    {
      label: t("wholesalePrice"),
      value: withTaxTypeSuffix(
        Number(item?.wholesale_price)
          ? `${currencyFormatter(item?.wholesale_price)} for ${Number(item?.wholesale_quantity)} ${item?.primary_unit_title ? item?.primary_unit_title : "Units"}`
          : null,
        item?.wholesale_price_with_tax,
      ),
    },
    ...(itemWiseTax
      ? [
          {
            label: t("tax"),
            value: isTaxApplied ? (
              <>
                {item?.tax_code}
                <span className="ms-2 text-default-secondary">
                  ({Number(item?.tax_rate)}%)
                </span>
              </>
            ) : (
              t("none")
            ),
          },
        ]
      : []),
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
      value: withTaxTypeSuffix(
        Number(item?.secondary_unit_sales_price)
          ? currencyFormatter(item?.secondary_unit_sales_price)
          : "",
        item?.secondary_sales_price_with_tax,
      ),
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
      <DialogContentBordered title="Item Details">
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
