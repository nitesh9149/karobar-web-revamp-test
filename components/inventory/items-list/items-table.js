import React from "react";
import { VerticalDotIcon } from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { BodySm } from "@/components/ui/typography";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { StockActions } from "./stock-actions";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function ItemsTable() {
  return (
    <Table className="mt-4">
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
        {[...Array(10).keys()].map((id) => {
          const quantityClassNames = {
            low: "text-orange",
            out: "text-error",
            normal: "",
          };

          const { itemName, category, image, quantity } =
            data[Math.floor(Math.random() * data.length)];

          const quantityMode =
            quantity > 5 ? "normal" : quantity <= 0 ? "out" : "low";

          const Comp = quantityMode === "normal" ? "p" : "button";

          const quantityNode = (
            <Comp className={quantityClassNames[quantityMode]}>
              {quantity} Pcs
            </Comp>
          );

          return (
            <TableRow key={id}>
              <TableCell>
                <div className="flex gap-3 items-center">
                  <Avatar size="1">
                    <AvatarImage src={image} alt={itemName} />
                    <AvatarFallback>{itemName[0]}</AvatarFallback>
                  </Avatar>
                  <BodySm className="max-w-32 truncate">{itemName}</BodySm>
                </div>
              </TableCell>
              <TableCell>Product</TableCell>
              <TableCell>{category}</TableCell>
              <TableCell>{TABLE_FALLBACK_TEXT}</TableCell>
              <TableCell>
                {quantityMode == "normal" ? (
                  quantityNode
                ) : (
                  <Tooltip>
                    <TooltipTrigger asChild>{quantityNode}</TooltipTrigger>
                    <TooltipContent
                      intent={quantityMode === "low" ? "warning" : "error"}
                      title={toolTipMessage[quantityMode]}
                    />
                  </Tooltip>
                )}
              </TableCell>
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
          );
        })}
      </TableBody>
    </Table>
  );
}

const data = [
  {
    itemName: "Eggs",
    category: "Food & Beverage",
    image:
      "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8ZWdnfGVufDB8fDB8fHww",
    quantity: "-10",
  },

  {
    itemName: "Macbook Pro 16 inch (2020 ) For Sale",
    category: "Electronics",
    quantity: "10",
    image:
      "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?q=80&w=1374&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    itemName: "Potato",
    category: "Vegetables",
    quantity: "5",
  },
];

const toolTipMessage = {
  out: "Item is Out of Stocks",
  low: "Item is on Low Stock",
};
