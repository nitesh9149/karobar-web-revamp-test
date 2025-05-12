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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ChevronDown } from "@/components/icons";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/router";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import mixpanel from "@/lib/mixpanel";
import { useQuantityFormatter } from "@/hooks/use-quantity-formatter";

const STOCK_RATE_COLUMN_MAP = (columns) =>
  [
    { column: "Item Name", accessor: (value) => value?.name },
    columns.includes("Sales Price") && {
      column: "Sales Price",
      accessor: (value) => value?.sales_price,
      type: "amount",
    },
    columns.includes("Purchase Price") && {
      column: "Purchase Price",
      accessor: (value) => value?.purchase_price,
      type: "amount",
    },
    columns.includes("MRP") && {
      column: "MRP",
      accessor: (value) => value?.market_price,
      type: "amount",
    },
    columns.includes("Wholesale Price") && {
      column: "Wholesale Price",
      accessor: (value) => value?.wholesale_price,
      type: "amount",
    },

    columns.includes("Quantity") && {
      column: "Quantity",
      accessor: (value) => `${value?.quantity} ${value?.unit ?? ""}`,
      // There is no proper way of appending unit at the end of type quantity as It would result to NaN
      // Inside Report Section Headers
      // Find a Better solution for this
      // type: "quantity",
    },
  ].filter(Boolean);

const useItemRateColumnOptions = () => {
  const hasHidePurchasePrice = useStaffPermissionCheck("hide_purchase_price");
  const purchasePriceColumnLabel = "Purchase Price";

  console.log({ hasHidePurchasePrice });

  const itemRateColumnOptions = [
    "Sales Price",
    purchasePriceColumnLabel,
    "MRP",
    "Wholesale Price",
    "Quantity",
  ];

  const filteredItemRateColumnOptions = itemRateColumnOptions.filter(
    (itemRateColumn) => {
      if (!hasHidePurchasePrice) return true;
      return itemRateColumn !== purchasePriceColumnLabel;
    },
  );

  return filteredItemRateColumnOptions;
};

const StockRateListReportSection = ({ type }) => {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const debouncedSearch = useDebounce(search);
  const { data: categories } = useAllInventoryCategories();
  const quantityFormatter = useQuantityFormatter();
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  const itemRateColumnOptions = useItemRateColumnOptions();
  const [columns, setColumns] = useState(itemRateColumnOptions);
  const isPermissionViewItem = useStaffPermissionCheck("view_item");

  const filterObj = {
    search: debouncedSearch,
    page_size: 10,
    category: category === "all" ? null : category,
    columns,
    ordering: "name",
  };

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useReportsStockRate(
      {
        ...filterObj,
      },
      { placeholderData: keepPreviousData },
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
          count={stockCount}
          title="Item List Report"
          filterObj={filterObj}
          disabled={isLoading || stockCount < 1}
          pdfProps={{
            totalEntries: stockCount,
            category:
              categories?.find((cat) => cat.idx === category)?.name ||
              "All Category",
            columns,
          }}
          columnMap={STOCK_RATE_COLUMN_MAP(columns)}
          fetchFn={getReportsStockRate}
          querykeyFn={stockReportsKeys.stockRateInfiniteList}
          pdfComponent={ItemRateListPdf}
        />
        <div className="flex items-start justify-start flex-wrap gap-3">
          <div className="w-full sm:max-w-80">
            <SearchInput
              size="slim"
              value={search}
              placeholder="Search..."
              onValueChange={setSearch}
            />
          </div>
          <Select
            value={category}
            onValueChange={(value) => {
              setCategory(value);
              mixpanel.trackViewReportFilters({ itemCategory: value });
            }}
          >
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
          <ColumnsCombobox
            value={columns}
            onChange={(newColumns) => {
              setColumns(newColumns);
              mixpanel.trackViewReportFilters({ rateList: newColumns });
            }}
            options={itemRateColumnOptions}
            canUncheck={columns?.length > 1}
          />
        </div>
        {!isLoading && stockCount < 1 ? (
          <NotFoundSection type="items" title="No Item Found!" />
        ) : (
          <Table
            ref={tableContainerRef}
            onTableContainerScroll={fetchMoreOnBottomReached}
          >
            <TableHeader>
              <TableRow>
                <TableHead>Item Name</TableHead>
                {columns.includes("Sales Price") && (
                  <TableHead>Sales Price</TableHead>
                )}
                {columns.includes("Purchase Price") && (
                  <TableHead>Purchase Price</TableHead>
                )}
                {columns.includes("MRP") && <TableHead>MRP</TableHead>}
                {columns.includes("Wholesale Price") && (
                  <TableHead>Wholesale Price</TableHead>
                )}
                {columns.includes("Quantity") && (
                  <TableHead>Quantity</TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableSkeleton col={columns?.length ? columns.length + 1 : 6} />
              ) : (
                stockData?.map(
                  ({
                    idx,
                    name,
                    quantity,
                    sales_price,
                    purchase_price,
                    market_price,
                    wholesale_price,
                    unit,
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
                          <TextHoverCard
                            className="max-w-[400px]"
                            text={name}
                          />
                        ) : (
                          TABLE_FALLBACK_TEXT
                        )}
                      </TableCell>

                      {columns.includes("Sales Price") && (
                        <TableCell>
                          {sales_price
                            ? currencyPositionFormatter(sales_price)
                            : TABLE_FALLBACK_TEXT}
                        </TableCell>
                      )}
                      {columns.includes("Purchase Price") && (
                        <TableCell>
                          {purchase_price
                            ? currencyPositionFormatter(purchase_price)
                            : TABLE_FALLBACK_TEXT}
                        </TableCell>
                      )}
                      {columns.includes("MRP") && (
                        <TableCell>
                          {market_price
                            ? currencyPositionFormatter(market_price)
                            : TABLE_FALLBACK_TEXT}
                        </TableCell>
                      )}
                      {columns.includes("Wholesale Price") && (
                        <TableCell>
                          {wholesale_price
                            ? currencyPositionFormatter(wholesale_price)
                            : TABLE_FALLBACK_TEXT}
                        </TableCell>
                      )}

                      {columns.includes("Quantity") && (
                        <TableCell>
                          {quantity
                            ? `${quantityFormatter(quantity)} ${unit ?? ""}`
                            : TABLE_FALLBACK_TEXT}
                        </TableCell>
                      )}
                    </TableRow>
                  ),
                )
              )}
              {isFetchingNextPage && (
                <TableSkeleton
                  row={10}
                  col={columns?.length ? columns.length + 1 : 6}
                />
              )}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
};

const ColumnsCombobox = ({ value, onChange, options, canUncheck }) => {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          intent="outline"
          className="text-default font-normal"
          size="2"
          iconEnd={ChevronDown}
        >
          Select Columns
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[210px] bg-background p-2 border border-border"
        align="start"
      >
        <div>
          {options.map((option) => (
            <div key={option} className="flex gap-2 p-1.5">
              <Checkbox
                id={option}
                checked={value.includes(option)}
                onCheckedChange={(checked) =>
                  checked
                    ? onChange([...value, option])
                    : canUncheck
                      ? onChange(value.filter((opt) => opt !== option))
                      : null
                }
              />
              <Label htmlFor={option}>{option}</Label>
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export { StockRateListReportSection };
