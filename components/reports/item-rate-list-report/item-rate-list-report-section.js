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
  useTotalStockValue,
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
import { useTranslation } from "@/lib/next-i18next";
import { ReportCard, ReportCardWrapper } from "../report-card";

export const SALES_PRICE_TRANS_KEY = "salesPrice";
export const PURCHASE_PRICE_TRANS_KEY = "purchasePrice";
export const MARKET_PRICE_TRANS_KEY = "mrp";
export const WHOLESALE_PRICE_TRANS_KEY = "wholesalePrice";
export const QUANTITY_TRANS_KEY = "quantity";
export const STOCK_VALUE_TRANS_KEY = "stockValue";

const STOCK_RATE_COLUMN_MAP = (columns) =>
  [
    { column: "itemName", accessor: (value) => value?.name },
    columns.includes(SALES_PRICE_TRANS_KEY) && {
      type: "amount",
      column: SALES_PRICE_TRANS_KEY,
      accessor: (value) => value?.sales_price,
    },
    columns.includes(PURCHASE_PRICE_TRANS_KEY) && {
      type: "amount",
      column: PURCHASE_PRICE_TRANS_KEY,
      accessor: (value) => value?.purchase_price,
    },
    columns.includes(MARKET_PRICE_TRANS_KEY) && {
      type: "amount",
      column: MARKET_PRICE_TRANS_KEY,
      accessor: (value) => value?.market_price,
    },
    columns.includes(WHOLESALE_PRICE_TRANS_KEY) && {
      type: "amount",
      column: WHOLESALE_PRICE_TRANS_KEY,
      accessor: (value) => value?.wholesale_price,
    },

    columns.includes(QUANTITY_TRANS_KEY) && {
      column: QUANTITY_TRANS_KEY,
      accessor: (value) => `${value?.quantity} ${value?.unit ?? ""}`,
      // There is no proper way of appending unit at the end of type quantity as It would result to NaN
      // Inside Report Section Headers
      // Find a Better solution for this
      // type: "quantity",
    },
    columns.includes(STOCK_VALUE_TRANS_KEY) && {
      type: "amount",
      column: STOCK_VALUE_TRANS_KEY,
      accessor: (value) => value?.stock_value,
    },
  ].filter(Boolean);

const useItemRateColumnOptions = () => {
  const hasHidePurchasePrice = useStaffPermissionCheck("hide_purchase_price");
  const purchasePriceColumnLabel = "purchasePrice";

  const itemRateColumnOptions = [
    "salesPrice",
    purchasePriceColumnLabel,
    "mrp",
    "wholesalePrice",
    "quantity",
    "stockValue",
  ];

  return itemRateColumnOptions.filter((itemRateColumn) => {
    if (!hasHidePurchasePrice) return true;
    return itemRateColumn !== purchasePriceColumnLabel;
  });
};

const StockRateListReportSection = ({ type }) => {
  const router = useRouter();
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const debouncedSearch = useDebounce(search);
  const { data: categories } = useAllInventoryCategories();

  const quantityFormatter = useQuantityFormatter();
  const currencyPositionFormatter = useCurrencyPositionFormatter();

  const itemRateColumnOptions = useItemRateColumnOptions();
  // const filteredItemRateColumnOptions = itemRateColumnOptions.filter(
  //   (item) => item !== "stockValue",
  // );
  const [columns, setColumns] = useState(itemRateColumnOptions);
  const isPermissionViewItem = useStaffPermissionCheck("view_item");

  const filterObj = {
    page_size: 10,
    ordering: "name",
    search: debouncedSearch,
    columns,
    category: category === "all" ? null : category,
  };

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useReportsStockRate(
      {
        ...filterObj,
      },
      { placeholderData: keepPreviousData },
    );

  const { data: totalStockValueData } = useTotalStockValue({
    category: filterObj.category,
  });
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

  const isSalesPriceSelected = columns.includes(SALES_PRICE_TRANS_KEY);
  const isPurchasePriceSelected = columns.includes(PURCHASE_PRICE_TRANS_KEY);
  const isMrpSelected = columns.includes(MARKET_PRICE_TRANS_KEY);
  const isWholesalePriceSelected = columns.includes(WHOLESALE_PRICE_TRANS_KEY);
  const isQuantitySelected = columns.includes(QUANTITY_TRANS_KEY);
  const isStockValueSelected = columns.includes(STOCK_VALUE_TRANS_KEY);

  return (
    <div className="h-full pb-6">
      <div className="space-y-4">
        <ReportSectionHeaders
          count={stockCount}
          title="itemListReport"
          filterObj={filterObj}
          disabled={isLoading || stockCount < 1}
          pdfProps={{
            columns,
            totalEntries: stockCount,
            category:
              categories?.find((cat) => cat.idx === category)?.name ||
              t("allCategories"),
            totalStockValue: totalStockValueData?.stock_value,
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
              placeholder={`${t("search")}...`}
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
              <SelectValue placeholder={t("allCategories")} />
            </SelectTrigger>
            <SelectContent className="max-w-[200px]">
              <SelectItemWithItemText value="all">
                {t("allCategories")}
              </SelectItemWithItemText>
              {categories?.map(({ idx, name }) => (
                <SelectItemWithItemText key={idx} value={idx}>
                  {name}
                </SelectItemWithItemText>
              ))}
            </SelectContent>
          </Select>
          <ItemRateListCombobox
            value={columns}
            onChange={(newColumns) => {
              setColumns(newColumns);
              mixpanel.trackViewReportFilters({ rateList: newColumns });
            }}
            options={itemRateColumnOptions}
            canUncheck={columns?.length > 1}
          />
        </div>
        <ReportCardWrapper count={stockCount}>
          <ReportCard
            type="entries"
            amount={stockCount ?? 0}
            description={`${t("totalItems")}`}
          />
          {isStockValueSelected && (
            <ReportCard
              amount={totalStockValueData?.stock_value}
              description={`${t("totalStockValue")}`}
            />
          )}
        </ReportCardWrapper>
        <div>
          {!isLoading && stockCount < 1 ? (
            <NotFoundSection type="items" title="noItemsFound" />
          ) : (
            <Table
              ref={tableContainerRef}
              onTableContainerScroll={fetchMoreOnBottomReached}
            >
              <TableHeader>
                <TableRow>
                  <TableHead>{t("itemName")}</TableHead>
                  {isSalesPriceSelected && (
                    <TableHead>{t(SALES_PRICE_TRANS_KEY)}</TableHead>
                  )}
                  {isPurchasePriceSelected && (
                    <TableHead>{t(PURCHASE_PRICE_TRANS_KEY)}</TableHead>
                  )}
                  {isMrpSelected && (
                    <TableHead>{t(MARKET_PRICE_TRANS_KEY)}</TableHead>
                  )}
                  {isWholesalePriceSelected && (
                    <TableHead>{t(WHOLESALE_PRICE_TRANS_KEY)}</TableHead>
                  )}
                  {isQuantitySelected && (
                    <TableHead>{t(QUANTITY_TRANS_KEY)}</TableHead>
                  )}
                  {isStockValueSelected && (
                    <TableHead>{t("stockValue")}</TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableSkeleton
                    col={columns.length ? columns.length + 1 : 6}
                  />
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
                      stock_value,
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
                        {isSalesPriceSelected && (
                          <TableCell>
                            {sales_price
                              ? currencyPositionFormatter(sales_price)
                              : TABLE_FALLBACK_TEXT}
                          </TableCell>
                        )}

                        {isPurchasePriceSelected && (
                          <TableCell>
                            {purchase_price
                              ? currencyPositionFormatter(purchase_price)
                              : TABLE_FALLBACK_TEXT}
                          </TableCell>
                        )}

                        {isMrpSelected && (
                          <TableCell>
                            {market_price
                              ? currencyPositionFormatter(market_price)
                              : TABLE_FALLBACK_TEXT}
                          </TableCell>
                        )}

                        {isWholesalePriceSelected && (
                          <TableCell>
                            {wholesale_price
                              ? currencyPositionFormatter(wholesale_price)
                              : TABLE_FALLBACK_TEXT}
                          </TableCell>
                        )}

                        {isQuantitySelected && (
                          <TableCell>
                            {quantity
                              ? `${quantityFormatter(quantity)} ${unit ?? ""}`
                              : TABLE_FALLBACK_TEXT}
                          </TableCell>
                        )}
                        {isStockValueSelected && (
                          <TableCell>
                            {stock_value
                              ? currencyPositionFormatter(stock_value)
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
                    col={columns.length ? columns.length + 1 : 6}
                  />
                )}
              </TableBody>
            </Table>
          )}
        </div>
      </div>
    </div>
  );
};

const ItemRateListCombobox = ({ value, onChange, options, canUncheck }) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          size="2"
          intent="outline"
          iconEnd={ChevronDown}
          className="text-default font-normal"
        >
          {t("selectRateList")}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-[210px] bg-background p-2 border border-border"
      >
        <div>
          {options.map((option) => (
            <div key={option} className="flex gap-2 p-1.5">
              <Checkbox
                id={option}
                checked={value.includes(option)}
                onCheckedChange={(checked) => {
                  if (checked) {
                    onChange([...value, option]);
                  } else if (canUncheck) {
                    onChange(value.filter((v) => v !== option));
                  }
                }}
              />
              <Label htmlFor={option}>{t(option)}</Label>
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export { StockRateListReportSection };
