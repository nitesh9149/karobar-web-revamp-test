"use client";
import { BodyMd } from "@/components/ui/typography";
import React from "react";

function ItemDetailSection({ label, value, type = "normal" }) {
  if (!value) return;
  return (
    <div className="p-4 flex items-center border-b border-inherit">
      <BodyMd className="flex-shrink-0 basis-[150px] text-default-secondary">
        <span>{label}</span>
        <span>:</span>
      </BodyMd>
      <BodyMd>{type === "money" ? `Rs. ${value}` : value}</BodyMd>
    </div>
  );
}

export function ItemDetailTabbedView({ itemDetail }) {
  console.log("item", itemDetail);
  return (
    <div>
      <div className="border rounded-3 overflow-hidden [&>*:last-child]:border-b-0  border-soft">
        <ItemDetailSection
          label="Item Type"
          value={itemDetail?.item_type_title}
        />
        <ItemDetailSection
          label="Wholesale Price"
          type="money"
          value={itemDetail?.wholesale_price}
        />
        <ItemDetailSection
          label="MRP"
          type="money"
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
            `${itemDetail.primary_unit_title} = ${itemDetail.conversion_rate} ${itemDetail.secondary_unit_title}`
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
    </div>
  );
}
