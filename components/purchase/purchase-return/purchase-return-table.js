import React, { useEffect, useRef } from "react";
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
import { PurchaseReturnActions } from "./purchase-return-actions";
import { formatDate, formatNumber, getDueDuration } from "@/utils";
import { useInView } from "react-intersection-observer";
import { NoInvoiceEmptyView } from "@/components/no-invoice-empty-view";

function PurchaseReturnTable({
  purchaseReturnList,
  isLoading,
  fetchNextPage,
  hasNextPage,
}) {
  const containerRef = useRef();
  const { ref, inView } = useInView({
    rootMargin: "0px 0px 200px 0px",
    root: containerRef.current,
  });

  useEffect(() => {
    if (hasNextPage && inView) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, inView]);

  purchaseReturnList?.forEach((element) => {
    element.status =
      Number(element.total_amount) > 0 && Number(element.used_amount) == 0
        ? "UNPAID"
        : Number(element.total_amount) == Number(element.used_amount)
        ? "PAID"
        : "PARTIAL";
    element.dueDuration = getDueDuration(element.date, element.due_date);
  });
  return (
    <>
      {purchaseReturnList?.length || isLoading ? (
        <Table ref={containerRef} className="mt-4">
          <TableHeader className="sticky top-0 z-10">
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
            {!isLoading ? (
              purchaseReturnList?.map(
                ({
                  idx,
                  number,
                  party_details,
                  date,
                  total_amount,
                  used_amount,
                  status,
                  dueDuration,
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
                      {Number(used_amount)
                        ? formatNumber(Number(used_amount))
                        : TABLE_FALLBACK_TEXT}
                      <BodyXs className="text-error-hover pt-[6px] font-medium">
                        {dueDuration}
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
                )
              )
            ) : (
              <TableSkeleton col={7} row={20} />
            )}
            <TableRow ref={ref} />
          </TableBody>
        </Table>
      ) : (
        <div className="py-8">
          <NoInvoiceEmptyView />
        </div>
      )}
    </>
  );
}
export { PurchaseReturnTable };
