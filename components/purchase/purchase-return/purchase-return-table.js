import React, { Fragment, useEffect, useRef } from "react";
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
import {
  formatDate,
  formatNumber,
  getDueDuration,
  getInvoiceStatus,
} from "@/utils";
import { useInView } from "react-intersection-observer";
import { NoInvoiceEmptyView } from "@/components/no-invoice-empty-view";
import { PurchaseReturnTableActions } from "./purchase-return-table-actions";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { DateTooltip } from "@/components/date-tooltip";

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

  const currencyFormatter = useCurrencyPositionFormatter();

  useEffect(() => {
    if (hasNextPage && inView) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, inView]);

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
                  due_date,
                }) => (
                  <TableRow key={idx}>
                    <TableCell>{number}</TableCell>
                    <TableCell>{party_details?.name}</TableCell>
                    <TableCell>
                      <DateTooltip date={date} />
                    </TableCell>
                    <TableCell>
                      <Badge
                        intent={
                          getInvoiceStatus(total_amount, used_amount) === "PAID"
                            ? "primarySoft"
                            : getInvoiceStatus(total_amount, used_amount) ===
                              "UNPAID"
                            ? "errorSoft"
                            : "cyanSoft"
                        }
                      >
                        {getInvoiceStatus(total_amount, used_amount)}
                      </Badge>
                    </TableCell>
                    <TableCell>{currencyFormatter(total_amount)}</TableCell>
                    <TableCell>
                      {Number(used_amount) ? (
                        <Fragment>
                          {currencyFormatter(Number(used_amount))}
                          <BodyXs className="text-error-hover pt-[6px] font-medium">
                            {getDueDuration(date, due_date)}
                          </BodyXs>
                        </Fragment>
                      ) : (
                        TABLE_FALLBACK_TEXT
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="gap-x-6 flex items-center">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <IconButton label="More Actions" intent="ghost">
                              <PdfIcon />
                            </IconButton>
                          </TooltipTrigger>
                          <TooltipContent title="Preview Invoice" />
                        </Tooltip>
                        <PurchaseReturnTableActions>
                          <IconButton
                            label="More Actions"
                            intent="neutralSoft"
                            className="bg-transparent"
                          >
                            <VerticalDotIcon />
                          </IconButton>
                        </PurchaseReturnTableActions>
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
