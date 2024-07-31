import React, { useEffect, useRef } from "react";
import { AutoRenewIcon, PdfIcon, VerticalDotIcon } from "@/components/icons";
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
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { QuotationTableActions } from "./quotation-table-actions";
import { useInView } from "react-intersection-observer";
import { formatDate, formatNumber } from "@/utils";
import { NoInvoiceEmptyView } from "@/components/no-invoice-empty-view";
import { DateTooltip } from "@/components/date-tooltip";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";

function QuotationTable({
  quotationList,
  isLoading,
  hasNextPage,
  fetchNextPage,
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
      {quotationList?.length || isLoading ? (
        <Table ref={containerRef} className="mt-4">
          <TableHeader className="sticky top-0 z-10">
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
            {!isLoading ? (
              quotationList?.map(
                ({
                  idx,
                  number,
                  party_details,
                  date,
                  total_amount,
                  due_date,
                }) => (
                  <TableRow key={idx}>
                    <TableCell>{number}</TableCell>
                    <TableCell>{party_details?.name}</TableCell>
                    <TableCell>
                      <DateTooltip date={date} />
                    </TableCell>
                    <TableCell>{currencyFormatter(total_amount)}</TableCell>
                    <TableCell>
                      {due_date ? (
                        <DateTooltip date={due_date} />
                      ) : (
                        TABLE_FALLBACK_TEXT
                      )}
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
                            <IconButton label="More Actions" intent="ghost">
                              <PdfIcon />
                            </IconButton>
                          </TooltipTrigger>
                          <TooltipContent title="Preview Quotation" />
                        </Tooltip>
                        <QuotationTableActions>
                          <IconButton
                            label="More Actions"
                            intent="neutralSoft"
                            className="bg-transparent"
                          >
                            <VerticalDotIcon />
                          </IconButton>
                        </QuotationTableActions>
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
export { QuotationTable };
