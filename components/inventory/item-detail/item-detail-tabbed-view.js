"use client";
import { Skeleton } from "@/components/ui/skeleton";
import { BodyMd } from "@/components/ui/typography";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import React from "react";
import { formatStockWithUnits } from "../format-stock-with-units";

function ItemDetailSection({ label, value, type }) {
  const currencyFormatter = useCurrencyPositionFormatter();
  if (!value || value == 0) return;
  return (
    <div className="p-4 flex items-center border-b border-inherit">
      <BodyMd className="flex-shrink-0 basis-[200px] text-default-secondary">
        <span>{label}</span>
        <span>:</span>
      </BodyMd>
      <BodyMd>{type === "cash" ? currencyFormatter(value) : value}</BodyMd>
    </div>
  );
}

export function ItemDetailTabbedView({ itemDetail, isLoading = false }) {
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
          label="Item Type"
          value={itemDetail?.item_type_title}
        />
        <ItemDetailSection
          type="cash"
          label="Wholesale Price"
          value={itemDetail?.wholesale_price}
        />
        <ItemDetailSection
          label="Min Wholesale Quantity"
          value={
            Number(itemDetail?.wholesale_quantity) &&
            `
          ${formatStockWithUnits({
            stock: Number(itemDetail.wholesale_quantity ?? 0),
            primaryUnit: itemDetail?.primary_unit_title,
            secondaryUnit: itemDetail?.secondary_unit_title,
            conversionRate: itemDetail?.conversion_rate,
          })}`
          }
        />
        <ItemDetailSection
          type="cash"
          label="MRP"
          value={itemDetail?.market_price}
        />
        <ItemDetailSection
          label="Primary Unit"
          value={itemDetail?.primary_unit_title}
        />
        <ItemDetailSection
          label="Secondary Unit"
          value={itemDetail?.secondary_unit_title}
        />
        <ItemDetailSection
          label="Conversion Rate"
          value={
            itemDetail?.conversion_rate &&
            itemDetail?.primary_unit_title &&
            itemDetail?.secondary_unit_title &&
            `1 ${itemDetail.primary_unit_title} = ${itemDetail.conversion_rate} ${itemDetail.secondary_unit_title}`
          }
        />
        <ItemDetailSection label="Item code" value={itemDetail?.code} />
        <ItemDetailSection label="Location" value={itemDetail?.location} />
        <ItemDetailSection
          label="Description"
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
