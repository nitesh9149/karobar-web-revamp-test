import React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { BodyMd } from "@/components/ui/typography";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useQuantityFormatter } from "@/hooks/use-quantity-formatter";
import { useUserStore } from "@/stores/user";
import { useTranslation } from "next-i18next";
import { useUserCountry } from "@/hooks/use-user-country";

function ItemDetailSection({ label, value, type, primaryUnit = "" }) {
  const currencyFormatter = useCurrencyPositionFormatter();
  const quantityFormatter = useQuantityFormatter();

  if (!value) return;
  return (
    <div className="p-4 flex items-center border-b border-inherit">
      <BodyMd className="flex-shrink-0 basis-[200px] text-default-secondary">
        <span>{label}</span>
        <span>:</span>
      </BodyMd>
      <BodyMd>
        {type === "currency"
          ? currencyFormatter(value)
          : type === "quantity"
            ? `${quantityFormatter(value)} ${primaryUnit}`
            : value}
      </BodyMd>
    </div>
  );
}

export function ItemDetailTabbedView({ itemDetail, isLoading = false }) {
  const { t } = useTranslation();
  const { user } = useUserStore();
  const country = useUserCountry();
  const currencyFormatter = useCurrencyPositionFormatter();
  const quantityFormatter = useQuantityFormatter();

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
          label={t("itemType")}
          value={itemDetail?.item_type_title}
        />
        <ItemDetailSection
          label={t("wholesalePrice")}
          value={
            Number(itemDetail?.wholesale_price)
              ? `${currencyFormatter(
                  itemDetail?.wholesale_price ?? 0,
                )} for ${quantityFormatter(
                  itemDetail?.wholesale_quantity ?? 0,
                )} ${itemDetail?.primary_unit_title || "Units"}`
              : null
          }
        />
        <ItemDetailSection
          label={t("lowStock")}
          type="quantity"
          value={Number(itemDetail?.low_stock)}
          primaryUnit={itemDetail?.primary_unit_title}
        />
        <ItemDetailSection
          type="currency"
          label={t("mrp")}
          value={Number(itemDetail?.market_price)}
        />
        <ItemDetailSection
          label={t("secondaryPrice")}
          value={
            Number(itemDetail?.secondary_unit_sales_price)
              ? `${currencyFormatter(
                  itemDetail?.secondary_unit_sales_price ?? 0,
                )} per ${itemDetail?.secondary_unit_title}`
              : null
          }
        />
        <ItemDetailSection
          label={t("primaryUnit")}
          value={itemDetail?.primary_unit_title}
        />
        <ItemDetailSection
          label={t("secondaryUnit")}
          value={itemDetail?.secondary_unit_title}
        />
        <ItemDetailSection
          label={t("conversionRate")}
          value={
            itemDetail?.conversion_rate &&
            itemDetail?.primary_unit_title &&
            itemDetail?.secondary_unit_title &&
            `1 ${itemDetail.primary_unit_title} = ${itemDetail.conversion_rate} ${itemDetail.secondary_unit_title}`
          }
        />
        <ItemDetailSection label={t("itemCode")} value={itemDetail?.code} />
        {country.showHSCode && (
          <ItemDetailSection label={t("hsCode")} value={itemDetail?.hs_code} />
        )}
        <ItemDetailSection label={t("location")} value={itemDetail?.location} />
        <ItemDetailSection
          label={t("description")}
          value={itemDetail?.description}
        />
      </div>
      {/* {itemDetail?.code && (
        <BarcodeSection
          code={itemDetail.code}
          price={itemDetail?.purchase_price}
          name={itemDetail?.name}
        />
      )} */}
    </>
  );
}
