import { VerticalDotIcon } from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { BodySm } from "@/components/ui/typography";
import { TABLE_FALLBACK_TEXT } from "@/lib/constants";
import Image from "next/image";
import React from "react";
import { StockActions } from "./stock-actions";

export function ItemsTable() {
  return (
    <Table className="mt-4">
      <TableCaption>Inventory Items List</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Item Name</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Category</TableHead>
          <TableHead>Item Code</TableHead>
          <TableHead>Quantity</TableHead>
          <TableHead>Sales Price</TableHead>
          <TableHead>Purchase Price</TableHead>
          <TableHead>Stock Value</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {[...Array(10).keys()].map((id) => (
          <TableRow key={id}>
            <TableCell>
              <div className="flex gap-3 items-center">
                <Image
                  width={40}
                  height={40}
                  src="/img/avatar.png"
                  alt="Item Name"
                />
                <BodySm className="max-w-32 truncate">
                  Macbook Pro 16 inch (2020 ) For Sale
                </BodySm>
              </div>
            </TableCell>
            <TableCell>Product</TableCell>
            <TableCell>Electronics</TableCell>
            <TableCell>{TABLE_FALLBACK_TEXT}</TableCell>
            <TableCell>10 Pcs</TableCell>
            <TableCell>Rs. 30</TableCell>
            <TableCell>Rs. 20</TableCell>
            <TableCell>
              <div className="gap-x-6 flex items-center">
                <p>Rs. 300</p>
                <StockActions>
                  <IconButton
                    label="More Action"
                    intent="neutralSoft"
                    className="bg-transparent"
                  >
                    <VerticalDotIcon />
                  </IconButton>
                </StockActions>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
