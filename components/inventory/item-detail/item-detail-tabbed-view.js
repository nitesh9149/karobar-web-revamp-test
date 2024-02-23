"use client";
import { BodyMd } from "@/components/ui/typography";
import React from "react";
import { Barcode } from "./barcode";

export function ItemDetailTabbedView() {
  return (
    <div>
      <div className="border rounded-3 overflow-hidden [&>*:last-child]:border-b-0  border-soft">
        {itemDetails.map(({ label, value }, id) => (
          <div
            key={id}
            className="p-4 flex items-center border-b border-inherit"
          >
            <BodyMd className="flex-shrink-0 basis-[150px] text-default-secondary">
              <span>{label}</span>
              <span>:</span>
            </BodyMd>
            <BodyMd>{value}</BodyMd>
          </div>
        ))}
      </div>
      <Barcode />
    </div>
  );
}

const itemDetails = [
  {
    label: "Item Type",
    value: "Product",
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
