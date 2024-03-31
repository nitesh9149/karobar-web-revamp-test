import React from "react";
import { AutoRenewIcon, PdfIcon, VerticalDotIcon } from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { QuotationActions } from "./quotation-actions";

const data = [
  {
    invoiceNo: "1001",
    partyName: "Sabin Thapa",
    date: "2023 Sep 25",
    amount: "Rs. 60,000",
    validDate: "2023 Sep 30",
  },
  {
    invoiceNo: "1002",
    partyName: "Sabin Thapa",
    date: "2023 Sep 25",
    amount: "Rs. 60,000",
    validDate: "",
  },
  {
    invoiceNo: "1003",
    partyName: "Sabin Thapa",
    date: "2023 Sep 25",
    amount: "Rs. 60,000",
    validDate: "2023 Sep 30",
  },
  {
    invoiceNo: "1004",
    partyName: "Sabin Thapa",
    date: "2023 Sep 25",
    amount: "Rs. 60,000",
    validDate: "2023 Sep 30",
  },
  {
    invoiceNo: "1005",
    partyName: "Sabin Thapa",
    date: "2023 Sep 25",
    amount: "Rs. 60,000",
    validDate: "",
  },
];
function QuotationTable() {
  return (
    <Table className="mt-4">
      <TableHeader>
        <TableRow>
          <TableHead>Quotation No.</TableHead>
          <TableHead>Party Name</TableHead>
          <TableHead>Date</TableHead>
          <TableHead>Total Amount</TableHead>
          <TableHead>Valid Upto</TableHead>
          <TableHead>Action</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {[...Array(10).keys()].map((id) => {
          const { invoiceNo, partyName, date, amount, validDate } =
            data[Math.floor(Math.random() * data.length)];

          return (
            <TableRow key={id}>
              <TableCell>{invoiceNo}</TableCell>
              <TableCell>{partyName}</TableCell>
              <TableCell>{date}</TableCell>
              <TableCell>{amount}</TableCell>
              <TableCell>
                {validDate ? validDate : TABLE_FALLBACK_TEXT}
              </TableCell>
              <TableCell>
                <div className="gap-x-6 flex items-center">
                  <Button
                    iconStart={AutoRenewIcon}
                    intent="ghost"
                    size="2"
                    className="min-w-[10rem]"
                  >
                    Convert To Sale
                  </Button>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <IconButton label="More Action" intent="ghost">
                        <PdfIcon />
                      </IconButton>
                    </TooltipTrigger>
                    <TooltipContent title="Preview Quotation" />
                  </Tooltip>
                  <QuotationActions>
                    <IconButton
                      label="More Action"
                      intent="neutralSoft"
                      className="bg-transparent"
                    >
                      <VerticalDotIcon />
                    </IconButton>
                  </QuotationActions>
                </div>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
export { QuotationTable };
