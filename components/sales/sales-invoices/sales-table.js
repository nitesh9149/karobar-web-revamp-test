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
  TableSkeleton,
} from "@/components/ui/table";
import { BodyXs } from "@/components/ui/typography";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { SalesActions } from "./sales-actions";
import { formatDate, formatNumber } from "@/utils";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import Image from "next/image";

function SalesTable({ salesList, isLoading }) {
  salesList?.forEach((element) => {
    element.status =
      Number(element.total_amount) > 0 && Number(element.used_amount) == 0
        ? "UNPAID"
        : Number(element.total_amount) == Number(element.used_amount)
        ? "PAID"
        : "PARTIAL";
  });
  return (
    <Table className="mt-4">
      <TableHeader>
        <TableRow>
          <TableHead>Invoice No.</TableHead>
          <TableHead>Party Name</TableHead>
          <TableHead>Date</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Total Amount</TableHead>
          <TableHead>Unpaid Amount</TableHead>
          <TableHead>Action</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {!isLoading ? (
          salesList?.map(
            ({
              idx,
              number,
              party_details,
              date,
              total_amount,
              used_amount,
              status,
              due,
            }) => (
              <TableRow key={idx}>
                <TableCell>{number}</TableCell>
                <TableCell>{party_details?.name}</TableCell>
                <TableCell>{formatDate(date)}</TableCell>
                <TableCell>
                  <Badge
                    intent={
                      status === "PAID"
                        ? "primarySoft"
                        : status === "UNPAID"
                        ? "errorSoft"
                        : "cyanSoft"
                    }
                  >
                    {status}
                  </Badge>
                </TableCell>
                <TableCell>{formatNumber(total_amount)}</TableCell>
                <TableCell>
                  {used_amount
                    ? formatNumber(used_amount)
                    : TABLE_FALLBACK_TEXT}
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
                    <SalesActions>
                      <IconButton
                        label="More Action"
                        intent="neutralSoft"
                        className="bg-transparent"
                      >
                        <VerticalDotIcon />
                      </IconButton>
                    </SalesActions>
                  </div>
                </TableCell>
              </TableRow>
            )
          )
        ) : (
          <TableSkeleton col={7} />
        )}
      </TableBody>
    </Table>
  );
}
function NoInvoiceEmptyView() {
  return (
    <Empty className="max-w-[356px]">
      <figure className="w-full max-w-[226px] aspect-square  mx-auto relative">
        <Image
          fill
          className="object-cover"
          src="/img/empty-list.webp"
          alt="Image for Empty List"
        />
      </figure>
      <EmptyHeader>
        <EmptyTitle>No Invoice Data Found</EmptyTitle>
        <EmptyDescription>
          Please search with different keywords.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}
export { SalesTable };
