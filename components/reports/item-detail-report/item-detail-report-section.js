"use client";
import { SearchInput } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import React, { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import { NotFoundSection } from "../not-found-section";
import { useDebounce } from "@/hooks/use-debounce";
import {
  useAllInventoryCategories,
  useInfiniteInventoryTransactionList,
} from "@/query-mutations/inventory";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { useQuantityFormatter } from "@/hooks/use-quantity-formatter";
import { ReportSectionHeaders } from "../report-section-headers";
import { TextHoverCard } from "@/components/hover-cards";
import {
  stockReportsKeys,
  useReportsStockQuantity,
} from "@/features/reports/queries-mutations";
import { keepPreviousData } from "@tanstack/react-query";
import { DateRangeFilter } from "@/components/date-range-filter";
import { format } from "date-fns";
import { ReportsItemCombobox } from "../item-detail-report/reports-item-combobox";
import { DateTooltip } from "@/components/date-tooltip";

const STOCK_QUANTITY_COLUMN_MAP = [
  { column: "Item Name", accessor: (value) => value?.name },
  {
    column: "Opening Stock",
    accessor: (value) =>
      `${value?.opening_stock ?? 0} ${value?.primary_unit_title || ""}`,
  },
  {
    column: "Quantity In",
    accessor: (value) =>
      `${value?.quantity_in ?? 0} ${value?.primary_unit_title || ""}`,
  },
  {
    column: "Quantity Out",
    accessor: (value) =>
      `${value?.quantity_out ?? 0} ${value?.primary_unit_title || ""}`,
  },
  {
    column: "Closing Stock",
    accessor: (value) =>
      `${value?.net_quantity ?? 0} ${value?.primary_unit_title || ""}`,
  },
];

const StockDetailReportSection = () => {
  const [type, setType] = useState("all");
  const [selectedDate, setSelectedDate] = useState({
    from: undefined,
    range: undefined,
  });
  const [item, setItem] = useState("");
  const filterObj = {
    page_size: 10,
    itemId: item?.idx || null,
    start_date: selectedDate?.from
      ? format(new Date(selectedDate.from), "yyyy-MM-dd")
      : null,
    end_date: selectedDate?.to
      ? format(new Date(selectedDate.to), "yyyy-MM-dd")
      : null,
  };

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useInfiniteInventoryTransactionList(
      {
        ...filterObj,
      },
      { enabled: !!item?.idx }
    );

  const stockCount = data?.pages?.[0]?.count ?? 0;
  const stockData = data?.pages.flatMap((page) => page.results);

  const [tableContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: stockData?.length,
      totalDbRowCount: stockCount,
    });

  const quantityFormatter = useQuantityFormatter();

  return (
    <div className="h-full pb-6">
      <div className="space-y-4">
        <ReportSectionHeaders
          title="Stock Quantity"
          filterObj={filterObj}
          disabled={isLoading || stockCount < 1}
          pdfProps={{
            totalEntries: stockCount,
            fromDate: selectedDate?.from,
            toDate: selectedDate?.to,
          }}
          columnMap={STOCK_QUANTITY_COLUMN_MAP}
          fetchFn={getReportsStockQuantity}
          querykeyFn={stockReportsKeys.stockQuantityInfiniteList}
          pdfComponent={StockQuantityPdf}
        />
        <div className="flex items-start justify-start flex-wrap gap-3">
          <ReportsItemCombobox value={item} onChange={setItem} />
          <DateRangeFilter selected={selectedDate} onSelect={setSelectedDate} />
        </div>
        {!item?.idx ? (
          <NotFoundSection title="Select Item to View Report" type="items" />
        ) : !isLoading && stockCount < 1 ? (
          <NotFoundSection title="No Transactions Found!" />
        ) : (
          <Table
            ref={tableContainerRef}
            containerClassName="max-h-[400px] overflow-y-auto"
            onTableContainerScroll={fetchMoreOnBottomReached}
          >
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Transaction Type</TableHead>
                <TableHead>Party Name</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Closing Quantity</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableSkeleton col={5} />
              ) : (
                stockData?.map(
                  ({
                    idx,
                    date,
                    type,
                    type_title,
                    party_name,
                    quantity,
                    unit_title,
                    net_quantity,
                    primary_unit_title,
                  }) => (
                    <TableRow key={idx}>
                      <TableCell>
                        {date ? <DateTooltip date={date} /> : null}
                      </TableCell>
                      <TableCell>{type_title || TABLE_FALLBACK_TEXT}</TableCell>
                      <TableCell>
                        {party_name ? (
                          <TextHoverCard text={party_name} />
                        ) : (
                          TABLE_FALLBACK_TEXT
                        )}
                      </TableCell>
                      <TableCell>
                        {type === "reduce" || type === "sale" ? "-" : "+"}{" "}
                        {quantityFormatter(quantity ?? 0)} {unit_title || ""}
                      </TableCell>
                      <TableCell>
                        {quantityFormatter(net_quantity ?? 0)}{" "}
                        {primary_unit_title}
                      </TableCell>
                    </TableRow>
                  )
                )
              )}
              {isFetchingNextPage && <TableSkeleton row={10} col={5} />}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
};

export { StockDetailReportSection };
