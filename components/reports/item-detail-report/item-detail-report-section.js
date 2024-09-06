"use client";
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
import {
  inventoryKeys,
  useInfiniteInventoryTransactionList,
} from "@/query-mutations/inventory";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { DATE_FILTERS, TABLE_FALLBACK_TEXT } from "@/data/constants";
import { useQuantityFormatter } from "@/hooks/use-quantity-formatter";
import { ReportSectionHeaders } from "../report-section-headers";
import { TextHoverCard } from "@/components/hover-cards";
import { useReportsStockDetailOverview } from "@/features/reports/queries-mutations";
import {
  DateRangeFilter,
  useDateRangeFilter,
} from "@/components/date-range-filter";
import { format } from "date-fns";
import { ReportsItemCombobox } from "../item-detail-report/reports-item-combobox";
import { DateTooltip } from "@/components/date-tooltip";
import { ItemDetailPdf } from "./item-detail-pdf";
import { getInventoryTransactionList } from "@/services/inventory";
import { ReportCard, ReportCardWrapper } from "../report-card";
import { cn } from "@/utils";
import {
  TRANSACTION_PARTY_NAME_MAP,
  TRANSACTIONS_URL_MAP,
} from "../all-transactions-report/all-transactions-report-section";
import { useRouter } from "next/router";

const STOCK_QUANTITY_COLUMN_MAP = [
  { column: "Date", accessor: (value) => value?.date, type: "date" },
  {
    column: "Transaction Type",
    accessor: (value) =>
      `${value?.type_title || ""} ${value?.number ? `#${value.number}` : ""}`,
  },
  {
    column: "Party Name",
    accessor: (value) =>
      value?.party_name
        ? value.party_name
        : TRANSACTION_PARTY_NAME_MAP[value?.type],
  },
  {
    column: "Quantity",
    accessor: (value) =>
      `${
        value?.type === "sale" ||
        value?.type === "purchase-return" ||
        value?.type === "reduce"
          ? "-"
          : "+"
      } ${Number(value?.quantity ?? 0)} ${value?.unit_title || ""}`,
  },
  {
    column: "CLosing Quantity",
    accessor: (value) => value?.net_quantity ?? 0,
    type: "quantity",
  },
  { column: "Unit", accessor: (value) => value?.primary_unit_title },
];

const StockDetailReportSection = () => {
  const router = useRouter();
  const [type, setType] = useState("all");
  const [selectedDate, setSelectedDate] = useDateRangeFilter({
    keyword: DATE_FILTERS.thisMonth,
  });
  const [item, setItem] = useState("");
  const filterObj = {
    page_size: 10,
    type: type === "all" ? null : type,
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

  const { data: overview } = useReportsStockDetailOverview(
    {
      ...filterObj,
      item: item?.idx,
    },
    {
      enabled: !!item?.idx,
    }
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
          title="Item Detail Report"
          filterObj={filterObj}
          disabled={isLoading || stockCount < 1}
          pdfProps={{
            itemName: item?.name,
            totalEntries: stockCount,
            fromDate: selectedDate?.from,
            toDate: selectedDate?.to,
          }}
          columnMap={STOCK_QUANTITY_COLUMN_MAP}
          fetchFn={getInventoryTransactionList}
          querykeyFn={inventoryKeys.infiniteTransactionList}
          pdfComponent={ItemDetailPdf}
        />
        <div className="flex items-start justify-start flex-wrap gap-3">
          <ReportsItemCombobox autoFocus value={item} onChange={setItem} />
          <Select value={type} onValueChange={setType}>
            <SelectTrigger intent="outline">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="max-w-[250px]">
              {itemActivityFilterOptions.map((option) => (
                <SelectItemWithItemText key={option.value} value={option.value}>
                  {option.label}
                </SelectItemWithItemText>
              ))}
            </SelectContent>
          </Select>
          <DateRangeFilter selected={selectedDate} onSelect={setSelectedDate} />
        </div>
        {item?.idx && (
          <ReportCardWrapper count={stockCount}>
            <ReportCard
              type="stock"
              primaryUnit={overview?.primary_unit_title}
              amount={overview?.quantity ?? 0}
              description="Current Stock Quantity"
            />
            <ReportCard
              amount={overview?.stock_value ?? 0}
              description="Stock Value"
            />
          </ReportCardWrapper>
        )}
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
                    number,
                    party_name,
                    quantity,
                    unit_title,
                    net_quantity,
                    primary_unit_title,
                  }) => (
                    <TableRow
                      key={idx}
                      className={cn(
                        type in TRANSACTIONS_URL_MAP && "cursor-pointer"
                      )}
                      onClick={() =>
                        type in TRANSACTIONS_URL_MAP &&
                        router.push(`/${TRANSACTIONS_URL_MAP[type]}/${idx}`)
                      }
                    >
                      <TableCell>
                        {date ? <DateTooltip date={date} /> : null}
                      </TableCell>
                      <TableCell>
                        {type_title ? (
                          <TextHoverCard
                            text={`${type_title} ${number ? `#${number}` : ""}`}
                          />
                        ) : (
                          TABLE_FALLBACK_TEXT
                        )}
                      </TableCell>
                      <TableCell>
                        <TextHoverCard
                          text={
                            party_name
                              ? party_name
                              : TRANSACTION_PARTY_NAME_MAP[type] ||
                                TABLE_FALLBACK_TEXT
                          }
                        />
                      </TableCell>
                      <TableCell>
                        {type === "reduce" ||
                        type === "sale" ||
                        type === "purchase-return"
                          ? "-"
                          : "+"}{" "}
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

const itemActivityFilterOptions = [
  {
    label: "All Transactions",
    value: "all",
  },
  {
    label: "Sales",
    value: "sale",
  },
  {
    label: "Purchase",
    value: "purchase",
  },
  {
    label: "Added Stock",
    value: "add",
  },
  {
    label: "Reduced Stock",
    value: "reduce",
  },
  {
    label: "Sales Return",
    value: "sale-return",
  },
  {
    label: "Purchase Return",
    value: "purchase-return",
  },
];

export { StockDetailReportSection };
