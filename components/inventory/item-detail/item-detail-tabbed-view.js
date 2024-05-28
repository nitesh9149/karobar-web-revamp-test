"use client";
import { BodyMd } from "@/components/ui/typography";
import React from "react";
import { Barcode } from "./barcode";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";

function ItemDetailSection({ label, value }) {
  return (
    <div className="p-4 flex items-center border-b border-inherit">
      <BodyMd className="flex-shrink-0 basis-[150px] text-default-secondary">
        <span>{label}</span>
        <span>:</span>
      </BodyMd>
      <BodyMd>{value ? value : TABLE_FALLBACK_TEXT}</BodyMd>
    </div>
  );
}

export function ItemDetailTabbedView({ itemDetail }) {
  return (
    <div>
      <div className="border rounded-3 overflow-hidden [&>*:last-child]:border-b-0  border-soft">
        <ItemDetailSection
          label="Item Type"
          value={itemDetail?.item_type_title}
        />
        <ItemDetailSection
          label="Wholesale Price"
          value={itemDetail?.wholesale_price}
        />
        <ItemDetailSection label="MRP" value={itemDetail?.market_price} />
        <ItemDetailSection
          label="Primary Unit"
          value={itemDetail?.primary_unit}
        />
        <ItemDetailSection
          label="Secondary Unit"
          value={itemDetail?.secondary_unit}
        />
        <ItemDetailSection
          label="Conversion Rate"
          value={itemDetail?.conversion_rate}
        />
        <ItemDetailSection label="Item code" value={itemDetail?.code} />
        <ItemDetailSection label="Location" value={itemDetail?.location} />
        <ItemDetailSection label="Description" value={itemDetail?.code} />
      </div>
      <Barcode />
    </div>
  );
}

const itemDetails = [
  {
    label: "Item Type",
    value: "item_type_title",
  },
  {
    label: "Wholesale Price",
    value: "Rs. 200/5 Box",
  },
  {
    label: "MRP",
    value: "Rs. 90",
  },
  {
    label: "Primary Unit",
    value: "Box (BOX)",
  },
  {
    label: "Secondary Unit",
    value: "Pieces (PCS)",
  },
  {
    label: "Conversion Rate",
    value: "1 BOX = 10 PCS",
  },
  {
    label: "Item Code",
    value: "12424323423",
  },
  {
    label: "Location",
    value: "Rack 1",
  },
  {
    label: "Description",
    value: "Office furniture and equipment.",
  },

  // {
  //   label: "Descriptionjsdfkljsdklf sldf sladfj asldkfj aslkd;f jsdljfk",
  //   value: "Office furniture and equipment.",
  // },
];
