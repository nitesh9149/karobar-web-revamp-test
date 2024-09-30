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
import { TRANSACTION_PARTY_NAME_MAP } from "../all-transactions-report/all-transactions-report-section";
import TransactionRowWrapper from "../../transaction-row-wrapper";
import { NextSeo } from "next-seo";

const STOCK_QUANTITY_COLUMN_MAP = (itemType) => [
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
    column: "Closing Quantity",
    accessor: (value) =>
      itemType != "service" ? value?.net_quantity ?? 0 : null,
    type: itemType != "service" && "quantity",
  },
  { column: "Unit", accessor: (value) => value?.primary_unit_title },
];

const StockDetailReportSection = () => {
  const [type, setType] = useState("all");
  const [selectedDate, setSelectedDate] = useDateRangeFilter({
    keyword: DATE_FILTERS.thisMonth,
  });
  const [item, setItem] = useState("");
  const filterObj = {
    page_size: 10,
    type: type === "all" ? null : type,
    itemId: item?.idx || null,
    ordering: "date",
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

  return (
    <>
      <NextSeo
        title={`Item Detail Report ${item?.name ? `of ${item.name}` : ""}`}
      />
      <div className="h-full pb-6">
        <div className="space-y-4">
          <ReportSectionHeaders
            title="Item Detail Report"
            filterObj={filterObj}
            disabled={isLoading || stockCount < 1}
            pdfProps={{
              itemName: item?.name,
              itemType: item?.item_type,
              totalEntries: stockCount,
              fromDate: selectedDate?.from,
              toDate: selectedDate?.to,
            }}
            columnMap={STOCK_QUANTITY_COLUMN_MAP(item?.item_type)}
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
                  <SelectItemWithItemText
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </SelectItemWithItemText>
                ))}
              </SelectContent>
            </Select>
            <DateRangeFilter
              selected={selectedDate}
              onSelect={setSelectedDate}
            />
          </div>
          {item?.idx && item?.item_type === "product" && (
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
                  stockData?.map((transaction) => (
                    <TransactionRow
                      key={transaction.idx}
                      transaction={{
                        ...transaction,
                        idx: transaction?.transaction,
                        itemType: item?.item_type,
                      }}
                    />
                  ))
                )}
                {isFetchingNextPage && <TableSkeleton row={10} col={5} />}
              </TableBody>
            </Table>
          )}
        </div>
      </div>
    </>
  );
};

const TransactionRow = ({ transaction }) => {
  const quantityFormatter = useQuantityFormatter();
  return (
    <TransactionRowWrapper transaction={transaction}>
      <TableCell>
        {transaction?.date ? <DateTooltip date={transaction.date} /> : null}
      </TableCell>
      <TableCell>
        {transaction?.type_title ? (
          <TextHoverCard
            text={`${transaction.type_title} ${
              transaction?.number ? `#${transaction.number}` : ""
            }`}
          />
        ) : (
          TABLE_FALLBACK_TEXT
        )}
      </TableCell>
      <TableCell>
        <TextHoverCard
          text={
            transaction?.party_name
              ? transaction.party_name
              : TRANSACTION_PARTY_NAME_MAP[transaction.type] ||
                TABLE_FALLBACK_TEXT
          }
        />
      </TableCell>
      <TableCell>
        {transaction?.type === "reduce" ||
        transaction?.type === "sale" ||
        transaction?.type === "purchase-return"
          ? "-"
          : "+"}{" "}
        {quantityFormatter(transaction?.quantity ?? 0)}{" "}
        {transaction?.unit_title || ""}
      </TableCell>
      {transaction?.itemType === "service" ? (
        <TableCell>{TABLE_FALLBACK_TEXT}</TableCell>
      ) : (
        <TableCell>
          {quantityFormatter(transaction?.net_quantity ?? 0)}{" "}
          {transaction?.primary_unit_title}
        </TableCell>
      )}
    </TransactionRowWrapper>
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
