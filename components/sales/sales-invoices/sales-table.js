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
import { SalesTableActions } from "./sales-table-actions";
import {
  getDueDuration,
  getInvoiceStatus,
} from "@/utils";
import { NoInvoiceEmptyView } from "@/components/no-invoice-empty-view";
import { useInView } from "react-intersection-observer";
import { DateTooltip } from "@/components/date-tooltip";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";

function SalesTable({ salesList, isLoading, hasNextPage, fetchNextPage }) {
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
      {salesList?.length || isLoading ? (
        <Table ref={containerRef}>
          <TableHeader className="sticky top-0 z-10">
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
                  due_date,
                  from_account_name,
                }) => (
                  <TableRow key={idx}>
                    <TableCell>{number}</TableCell>
                    <TableCell>
                      {party_details?.name
                        ? party_details?.name
                        : "On " + from_account_name}
                    </TableCell>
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
                      <ViewDueAmountAndPeriod
                        usedAmount={used_amount}
                        date={date}
                        dueDate={due_date}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="gap-x-6 flex items-center">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <IconButton
                              href={`/sales-invoices/preview-invoice/?invoiceId=${idx}`}
                              label="More Actions"
                              intent="ghost"
                            >
                              <PdfIcon />
                            </IconButton>
                          </TooltipTrigger>
                          <TooltipContent title="Preview Invoice" />
                        </Tooltip>
                        <SalesTableActions idx={idx}>
                          <IconButton
                            label="More Actions"
                            intent="neutralSoft"
                            className="bg-transparent"
                          >
                            <VerticalDotIcon />
                          </IconButton>
                        </SalesTableActions>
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

function ViewDueAmountAndPeriod({ usedAmount, date, dueDate }) {
  const currencyFormatter = useCurrencyPositionFormatter();
  return Number(usedAmount) ? (
    <Fragment>
      {currencyFormatter(Number(usedAmount))}
      <BodyXs className="text-error-hover pt-[6px] font-medium">
        {getDueDuration(date, dueDate)}
      </BodyXs>
    </Fragment>
  ) : (
    TABLE_FALLBACK_TEXT
  );
}

export { SalesTable, ViewDueAmountAndPeriod };
