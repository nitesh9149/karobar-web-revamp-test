import React from "react";
import { PdfIcon, VerticalDotIcon } from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { BodyXs } from "@/components/ui/typography";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { PurchaseReturnActions } from "./purchase-return-actions";

const data = [
  {
    invoiceNo: "1001",
    partyName: "Sabin Thapa",
    date: "2023 Sep 25",
    status: "paid",
    statusValue: "Paid",
    amount: "Rs. 60,000",
    unpaidAmount: "Rs. 2000",
    due: "",
  },
  {
    invoiceNo: "1002",
    partyName: "Sabin Thapa",
    date: "2023 Sep 25",
    status: "paid",
    statusValue: "Paid",
    amount: "Rs. 60,000",
    unpaidAmount: "Rs. 2000",
    due: "Due in 7 Days",
  },
  {
    invoiceNo: "1003",
    partyName: "Sabin Thapa",
    date: "2023 Sep 25",
    status: "unpaid",
    statusValue: "Unpaid",
    amount: "Rs. 60,000",
    unpaidAmount: "",
    due: "",
  },
  {
    invoiceNo: "1004",
    partyName: "Sabin Thapa",
    date: "2023 Sep 25",
    status: "paid",
    statusValue: "Paid",
    amount: "Rs. 60,000",
    unpaidAmount: "Rs. 2000",
    due: "Overdue",
  },
  {
    invoiceNo: "1005",
    partyName: "Sabin Thapa",
    date: "2023 Sep 25",
    status: "partial",
    statusValue: "Partial",
    amount: "Rs. 60,000",
    unpaidAmount: "Rs. 2000",
    due: "Due in 14 Days",
  },
];
function PurchaseReturnTable() {
  return (
    <Table className="mt-4">
      <TableHeader>
        <TableRow>
          <TableHead>Return No.</TableHead>
          <TableHead>Party Name</TableHead>
          <TableHead>Date</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Total Amount</TableHead>
          <TableHead>Unpaid Amount</TableHead>
          <TableHead>Action</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {[...Array(10).keys()].map((id) => {
          const {
            invoiceNo,
            partyName,
            date,
            status,
            statusValue,
            amount,
            unpaidAmount,
            due,
          } = data[Math.floor(Math.random() * data.length)];

          return (
            <TableRow key={id}>
              <TableCell>{invoiceNo}</TableCell>
              <TableCell>{partyName}</TableCell>
              <TableCell>{date}</TableCell>
              <TableCell>
                <Badge
                  intent={
                    status === "paid"
                      ? "primarySoft"
                      : status === "unpaid"
                      ? "errorSoft"
                      : "cyanSoft"
                  }
                >
                  {statusValue}
                </Badge>
              </TableCell>
              <TableCell>{amount}</TableCell>
              <TableCell>
                {unpaidAmount ? unpaidAmount : TABLE_FALLBACK_TEXT}
                <BodyXs className="text-error-hover pt-[6px] font-medium">
                  {due ? due : ""}
                </BodyXs>
              </TableCell>
              <TableCell>
                <div className="gap-x-6 flex items-center">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <IconButton label="More Action" intent="ghost">
                        <PdfIcon />
                      </IconButton>
                    </TooltipTrigger>
                    <TooltipContent title="Preview Invoice" />
                  </Tooltip>
                  <PurchaseReturnActions>
                    <IconButton
                      label="More Action"
                      intent="neutralSoft"
                      className="bg-transparent"
                    >
                      <VerticalDotIcon />
                    </IconButton>
                  </PurchaseReturnActions>
                </div>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
export { PurchaseReturnTable };
