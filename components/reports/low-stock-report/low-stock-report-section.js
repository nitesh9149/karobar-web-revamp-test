"use client";
import { SearchInput } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import React, { useEffect, useState } from "react";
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
import { useQuantityFormatter } from "@/hooks/use-quantity-formatter";
import { ReportSectionHeaders } from "../report-section-headers";
import { TextHoverCard } from "@/components/hover-cards";
import { LowStockPdf } from "./low-stock-pdf";
import {
  stockReportsKeys,
  useReportsLowStock,
} from "@/features/reports/queries-mutations";
import { keepPreviousData } from "@tanstack/react-query";
import { getReportsLowStock } from "@/features/reports/services";
import { useRouter } from "next/router";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import mixpanel from "@/lib/mixpanel";

const LOW_STOCK_COLUMN_MAP = [
  { column: "Item Name", accessor: (value) => value?.name },
  {
    column: "Low Stock Level",
    accessor: (value) => value?.low_stock,
    type: "quantity",
  },
  {
    column: "Stock Quantity",
    accessor: (value) => value?.net_quantity,
    type: "quantity",
  },
  {
    column: "Unit",
    accessor: (value) => value?.primary_unit_title,
  },
];

const LowStockReportSection = ({ type }) => {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const debouncedSearch = useDebounce(search);
  const quantityFormatter = useQuantityFormatter();
  const { data: categories } = useAllInventoryCategories();
  const isPermissionViewItem = useStaffPermissionCheck("view_item");

  const filterObj = {
    search: debouncedSearch,
    page_size: 10,
    category: category === "all" ? null : category,
    ordering: "net_quantity__quantity",
  };

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useReportsLowStock(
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

  useEffect(() => {
    if (debouncedSearch) {
      mixpanel.trackViewReportFilters({
        type,
        search: debouncedSearch,
      });
    }
  }, [debouncedSearch, type]);

  return (
    <div className="h-full pb-6">
      <div className="space-y-4">
        <ReportSectionHeaders
          title="Low Stock Report"
          filterObj={filterObj}
          disabled={isLoading || stockCount < 1}
          pdfProps={{
            totalEntries: stockCount,
            category:
              categories?.find((cat) => cat.idx === category)?.name ||
              "All Category",
          }}
          columnMap={LOW_STOCK_COLUMN_MAP}
          fetchFn={getReportsLowStock}
          querykeyFn={stockReportsKeys.lowStockInfiniteList}
          pdfComponent={LowStockPdf}
        />
        <div className="flex items-start justify-start flex-wrap gap-3">
          <div className="w-full sm:max-w-80">
            <SearchInput
              size="slim"
              value={search}
              placeholder="Search..."
              onValueChange={(value) => setSearch(value)}
            />
          </div>
          <Select
            value={category}
            onValueChange={(value) => {
              setCategory(value);
              mixpanel.trackViewReportFilters({ itemCategory: value });
            }}
          >
            <SelectTrigger intent="outline" className="max-w-[150px]">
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
          <NotFoundSection type="items" title="No Item Found!" />
        ) : (
          <Table
            ref={tableContainerRef}
            containerClassName="max-h-[calc(100vh-15rem)] overflow-y-auto"
            onTableContainerScroll={fetchMoreOnBottomReached}
          >
            <TableHeader>
              <TableRow>
                <TableHead>Item Name</TableHead>
                <TableHead>Low Stock Level</TableHead>
                <TableHead>Stock Quantity</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableSkeleton col={3} />
              ) : (
                stockData?.map(
                  ({
                    idx,
                    name,
                    net_quantity,
                    low_stock,
                    primary_unit_title,
                  }) => (
                    <TableRow
                      key={idx}
                      className="cursor-pointer"
                      onClick={() => {
                        if (isPermissionViewItem) {
                          router.push(`/inventory/item-detail/${idx}`);
                        }
                      }}
                    >
                      <TableCell>
                        {name ? (
                          <TextHoverCard text={name} />
                        ) : (
                          TABLE_FALLBACK_TEXT
                        )}
                      </TableCell>
                      <TableCell>
                        {low_stock
                          ? `${quantityFormatter(low_stock ?? 0)} ${
                              primary_unit_title || ""
                            }`
                          : TABLE_FALLBACK_TEXT}
                      </TableCell>
                      <TableCell>
                        {quantityFormatter(net_quantity ?? 0)}{" "}
                        {primary_unit_title}
                      </TableCell>
                    </TableRow>
                  )
                )
              )}
              {isFetchingNextPage && <TableSkeleton row={10} col={3} />}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
};

export { LowStockReportSection };
