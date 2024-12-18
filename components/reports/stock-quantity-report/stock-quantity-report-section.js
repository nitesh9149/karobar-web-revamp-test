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
import { DATE_FILTERS, TABLE_FALLBACK_TEXT } from "@/data/constants";
import { useQuantityFormatter } from "@/hooks/use-quantity-formatter";
import { ReportSectionHeaders } from "../report-section-headers";
import { TextHoverCard } from "@/components/hover-cards";
import {
  stockReportsKeys,
  useReportsStockQuantity,
} from "@/features/reports/queries-mutations";
import { keepPreviousData } from "@tanstack/react-query";
import { StockQuantityPdf } from "./stock-quantity-pdf";
import { getReportsStockQuantity } from "@/features/reports/services";
import {
  DateRangeFilter,
  useDateRangeFilter,
} from "@/components/date-range-filter";
import { format } from "date-fns";
import { useRouter } from "next/router";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import mixpanel from "@/lib/mixpanel";

const STOCK_QUANTITY_COLUMN_MAP = [
  { column: "Item Name", accessor: (value) => value?.name },
  {
    column: "Opening Stock",
    accessor: (value) => value?.opening_stock,
    type: "quantity",
  },
  {
    column: "Unit",
    accessor: (value) => value?.primary_unit_title,
  },
  {
    column: "Quantity In",
    accessor: (value) => value?.quantity_in,
    type: "quantity",
  },
  {
    column: "Quantity Out",
    accessor: (value) => value?.quantity_out,
    type: "quantity",
  },
  {
    column: "Closing Stock",
    accessor: (value) => value?.closing_quantity,
    type: "quantity",
  },
];

const StockQuantityReportSection = ({ type }) => {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const quantityFormatter = useQuantityFormatter();
  const isPermissionViewItem = useStaffPermissionCheck("view_item");

  const [selectedDate, setSelectedDate] = useDateRangeFilter({
    keyword: DATE_FILTERS.thisMonth,
  });

  const debouncedSearch = useDebounce(search);
  const { data: categories } = useAllInventoryCategories();

  const filterObj = {
    search: debouncedSearch,
    page_size: 10,
    category: category === "all" ? null : category,
    start_date: selectedDate?.from
      ? format(selectedDate.from, "yyyy-MM-dd")
      : null,
    end_date: selectedDate?.to ? format(selectedDate.to, "yyyy-MM-dd") : null,
    ordering: "name",
    item_type: "product",
  };

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useReportsStockQuantity(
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
      mixpanel.trackViewReportFilters({ type, search: debouncedSearch });
    }
  }, [debouncedSearch, type]);

  return (
    <div className="h-full pb-6">
      <div className="space-y-4">
        <ReportSectionHeaders
          title="Stock Quantity Report"
          filterObj={filterObj}
          disabled={isLoading || stockCount < 1}
          pdfProps={{
            totalEntries: stockCount,
            fromDate: selectedDate?.from,
            toDate: selectedDate?.to,
            category:
              categories?.find((cat) => cat.idx === category)?.name ||
              "All Category",
          }}
          columnMap={STOCK_QUANTITY_COLUMN_MAP}
          fetchFn={getReportsStockQuantity}
          querykeyFn={stockReportsKeys.stockQuantityInfiniteList}
          pdfComponent={StockQuantityPdf}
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
              mixpanel.trackViewReportFilters({ type, itemCategory: value });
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
          <DateRangeFilter
            selected={selectedDate}
            onSelect={(range) => {
              setSelectedDate(range);
              mixpanel.trackViewReportFilters({ type, dateRange: range });
            }}
          />
        </div>
        {!isLoading && stockCount < 1 ? (
          <NotFoundSection type="items" title="No Items Found!" />
        ) : (
          <Table
            ref={tableContainerRef}
            containerClassName="max-h-[calc(100vh-15rem)] overflow-y-auto"
            onTableContainerScroll={fetchMoreOnBottomReached}
          >
            <TableHeader>
              <TableRow>
                <TableHead>Item Name</TableHead>
                <TableHead>Opening Stock</TableHead>
                <TableHead>Quantity In</TableHead>
                <TableHead>Quantity Out</TableHead>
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
                    name,
                    closing_quantity,
                    opening_stock,
                    quantity_in,
                    quantity_out,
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
                        {opening_stock
                          ? `${quantityFormatter(opening_stock ?? 0)}
                        ${primary_unit_title || ""}`
                          : TABLE_FALLBACK_TEXT}
                      </TableCell>
                      <TableCell>
                        {quantity_in
                          ? `${quantityFormatter(quantity_in ?? 0)}
                        ${primary_unit_title || ""}`
                          : TABLE_FALLBACK_TEXT}
                      </TableCell>
                      <TableCell>
                        {quantity_out
                          ? `${quantityFormatter(quantity_out ?? 0)}
                        ${primary_unit_title || ""}`
                          : TABLE_FALLBACK_TEXT}
                      </TableCell>
                      <TableCell>
                        {quantityFormatter(closing_quantity ?? 0)}{" "}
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

export { StockQuantityReportSection };
