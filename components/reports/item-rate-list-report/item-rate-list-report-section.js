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
import { useAllInventoryCategories } from "@/query-mutations/inventory";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { ReportSectionHeaders } from "../report-section-headers";
import { TextHoverCard } from "@/components/hover-cards";
import {
  stockReportsKeys,
  useReportsStockRate,
} from "@/features/reports/queries-mutations";
import { keepPreviousData } from "@tanstack/react-query";
import { ItemRateListPdf } from "./item-rate-list-pdf";
import { getReportsStockRate } from "@/features/reports/services";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";

const STOCK_RATE_COLUMN_MAP = [
  { column: "Item Name", accessor: (value) => value?.name },
  {
    column: "Purchase Price",
    accessor: (value) => value?.purchase_price,
  },
  {
    column: "Sales Price",
    accessor: (value) => value?.sales_price,
  },
  {
    column: "MRP",
    accessor: (value) => value?.market_price,
  },
  {
    column: "Wholesale Price",
    accessor: (value) => value?.wholesale_price,
  },
];

const StockRateListReportSection = () => {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const debouncedSearch = useDebounce(search);
  const { data: categories } = useAllInventoryCategories();

  const filterObj = {
    search: debouncedSearch,
    page_size: 10,
    category: category === "all" ? null : category,
  };

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useReportsStockRate(
      {
        ...filterObj,
      },
      { placeholderData: keepPreviousData }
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

  const currencyPositionFormatter = useCurrencyPositionFormatter();
  return (
    <div className="h-full pb-6">
      <div className="space-y-4">
        <ReportSectionHeaders
          title="Item Rate List"
          filterObj={filterObj}
          disabled={isLoading || stockCount < 1}
          pdfProps={{
            totalEntries: stockCount,
            category:
              categories?.find((cat) => cat.idx === category)?.name ||
              "All Category",
          }}
          columnMap={STOCK_RATE_COLUMN_MAP}
          fetchFn={getReportsStockRate}
          querykeyFn={stockReportsKeys.stockRateInfiniteList}
          pdfComponent={ItemRateListPdf}
        />
        <div className="flex items-start justify-start flex-wrap gap-3">
          <div className="w-full sm:max-w-80">
            <SearchInput
              value={search}
              onValueChange={(value) => setSearch(value)}
              size="slim"
              placeholder={`Search...`}
            />
          </div>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger intent="outline">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent className="max-w-[200px]">
              <SelectItemWithItemText value="all">
                All Categories
              </SelectItemWithItemText>
              {categories?.map(({ idx, name }) => (
                <SelectItemWithItemText key={idx} value={idx}>
                  {name}
                </SelectItemWithItemText>
              ))}
            </SelectContent>
          </Select>
        </div>
        {!isLoading && stockCount < 1 ? (
          <NotFoundSection type="items" title="No Item Found" />
        ) : (
          <Table
            ref={tableContainerRef}
            containerClassName="max-h-[400px] overflow-y-auto"
            onTableContainerScroll={fetchMoreOnBottomReached}
          >
            <TableHeader>
              <TableRow>
                <TableHead>Item Name</TableHead>
                <TableHead>Purchase Price</TableHead>
                <TableHead>Sales Price</TableHead>
                <TableHead>MRP</TableHead>
                <TableHead>Wholesale Price</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableSkeleton col={5} />
              ) : (
                stockData?.map(
                  ({
                    idx,
                    name,
                    sales_price,
                    purchase_price,
                    market_price,
                    wholesale_price,
                  }) => (
                    <TableRow key={idx}>
                      <TableCell>
                        {name ? (
                          <TextHoverCard text={name} />
                        ) : (
                          TABLE_FALLBACK_TEXT
                        )}
                      </TableCell>
                      <TableCell>
                        {purchase_price
                          ? currencyPositionFormatter(purchase_price)
                          : TABLE_FALLBACK_TEXT}
                      </TableCell>
                      <TableCell>
                        {sales_price
                          ? currencyPositionFormatter(sales_price)
                          : TABLE_FALLBACK_TEXT}
                      </TableCell>
                      <TableCell>
                        {market_price
                          ? currencyPositionFormatter(market_price)
                          : TABLE_FALLBACK_TEXT}
                      </TableCell>
                      <TableCell>
                        {wholesale_price
                          ? currencyPositionFormatter(wholesale_price)
                          : TABLE_FALLBACK_TEXT}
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

export { StockRateListReportSection };
