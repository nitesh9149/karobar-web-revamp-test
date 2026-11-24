import React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { BodyMd } from "@/components/ui/typography";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useQuantityFormatter } from "@/hooks/use-quantity-formatter";
import { useTranslation } from "next-i18next";
import { useUserCountry } from "@/hooks/use-user-country";
import { useItemWiseTaxEnabled } from "@/hooks/use-item-wise-tax-enabled";
import { BarcodeSection } from "./barcode";
import { useBusinessStore } from "@/stores/business";
import { useShallow } from "zustand/react/shallow";

// an item's prices carry a with / without tax flag only when a tax rate is
// applied to it
export function isItemTaxApplied(item, itemWiseTax) {
  return (
    !!itemWiseTax &&
    item?.tax_rate !== undefined &&
    item?.tax_rate !== null &&
    item?.tax_rate !== ""
  );
}

export function getPriceTaxTypeLabel(withTax) {
  return withTax ? "incTax" : "excTax";
}

function ItemDetailSection({
  label,
  value,
  type,
  primaryUnit = "",
  suffix = null,
}) {
  const { t } = useTranslation();
  const quantityFormatter = useQuantityFormatter();
  const currencyFormatter = useCurrencyPositionFormatter();

  if (!value) return;
  return (
    <div className="p-4 flex items-center border-b border-inherit">
      <BodyMd className="flex-shrink-0 basis-[200px] text-default-secondary">
        <span>{t(label)}</span>
        <span>:</span>
      </BodyMd>
      <BodyMd>
        {type === "currency"
          ? currencyFormatter(value)
          : type === "quantity"
            ? `${quantityFormatter(value)} ${primaryUnit}`
            : value}
        {suffix && (
          <span className="text-default-tertiary">{` · ${suffix}`}</span>
        )}
      </BodyMd>
    </div>
  );
}

export function ItemDetailTabbedView({ itemDetail, isLoading = false }) {
  const { t } = useTranslation();
  const country = useUserCountry();
  const currencyFormatter = useCurrencyPositionFormatter();
  const quantityFormatter = useQuantityFormatter();
  const { inventorySettings } = useBusinessStore(
    useShallow((state) => ({
      inventorySettings: state.settings.inventorySettings,
    })),
  );
  const enableBarcodeScan = inventorySettings?.enableBarcodeScan ?? false;
  const itemWiseTax = useItemWiseTaxEnabled();
  const isTaxApplied = isItemTaxApplied(itemDetail, itemWiseTax);
  const taxTypeSuffix = (withTax) =>
    isTaxApplied ? t(getPriceTaxTypeLabel(withTax)) : null;

  if (isLoading) {
    return (
      <div className="border rounded-3 overflow-hidden [&>*:last-child]:border-b-0 border-soft">
        {Array.from({ length: 5 }).map((_, i) => {
          return (
            <div
              key={i}
              className="p-4 flex items-center border-b border-inherit gap-4"
            >
              <Skeleton className="w-[160px] h-[20px] rounded-4" />
              <Skeleton className="w-[150px] h-[20px] rounded-4" />
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <>
      <div className="border rounded-3 overflow-hidden [&>*:last-child]:border-b-0 border-soft">
        <ItemDetailSection
          label="itemType"
          value={itemDetail?.item_type_title}
        />
        <ItemDetailSection
          label="wholesalePrice"
          value={
            Number(itemDetail?.wholesale_price)
              ? `${currencyFormatter(
                  itemDetail?.wholesale_price ?? 0,
                )} for ${quantityFormatter(
                  itemDetail?.wholesale_quantity ?? 0,
                )} ${itemDetail?.primary_unit_title || "Units"}`
              : null
          }
          suffix={taxTypeSuffix(itemDetail?.wholesale_price_with_tax)}
        />
        {itemWiseTax && (
          <ItemDetailSection
            label="tax"
            value={
              isTaxApplied ? (
                <>
                  {itemDetail?.tax_code}
                  <span className="ms-2 text-default-secondary">
                    ({Number(itemDetail.tax_rate)}%)
                  </span>
                </>
              ) : (
                t("none")
              )
            }
          />
        )}
        <ItemDetailSection
          label="lowStock"
          type="quantity"
          value={Number(itemDetail?.low_stock)}
          primaryUnit={itemDetail?.primary_unit_title}
        />
        <ItemDetailSection
          type="currency"
          label="mrp"
          value={Number(itemDetail?.market_price)}
        />
        <ItemDetailSection
          label="secondaryPrice"
          value={
            Number(itemDetail?.secondary_unit_sales_price)
              ? `${currencyFormatter(
                  itemDetail?.secondary_unit_sales_price ?? 0,
                )} per ${itemDetail?.secondary_unit_title}`
              : null
          }
          suffix={taxTypeSuffix(itemDetail?.secondary_sales_price_with_tax)}
        />
        <ItemDetailSection
          label="primaryUnit"
          value={itemDetail?.primary_unit_title}
        />
        <ItemDetailSection
          label="secondaryUnit"
          value={itemDetail?.secondary_unit_title}
        />
        <ItemDetailSection
          label="conversionRate"
          value={
            itemDetail?.conversion_rate &&
            itemDetail?.primary_unit_title &&
            itemDetail?.secondary_unit_title &&
            `1 ${itemDetail.primary_unit_title} = ${quantityFormatter(itemDetail.conversion_rate)} ${itemDetail.secondary_unit_title}`
          }
        />
        <ItemDetailSection label="itemCode" value={itemDetail?.code} />
        {country.showHSCode && (
          <ItemDetailSection label="hsCode" value={itemDetail?.hs_code} />
        )}
        <ItemDetailSection label="location" value={itemDetail?.location} />
        <ItemDetailSection
          label="description"
          value={itemDetail?.description}
        />
      </div>
      {itemDetail?.code && enableBarcodeScan && (
        <BarcodeSection
          code={itemDetail.code}
          price={itemDetail?.purchase_price}
          name={itemDetail?.name}
        />
      )}
    </>
  );
}
